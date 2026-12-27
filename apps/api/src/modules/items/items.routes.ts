import { Router, type Request, type Response } from "express";
import {
  createItemSchema,
  listItemsQuerySchema,
  updateItemSchema,
  type CreateItemInput,
  type ItemDto,
  type ListItemsQuery,
  type Paginated,
  type UpdateItemInput,
} from "@shipmui/shared";
import type { Item, Prisma } from "../../generated/prisma/client.js";
import { prisma } from "../../lib/prisma.js";
import { notFound } from "../../lib/errors.js";
import { param, validate, validatedQuery } from "../../middleware/validate.js";
import { currentUser, requireAuth } from "../../middleware/auth.js";

export const itemsRouter: Router = Router();

itemsRouter.use(requireAuth);

export function toItemDto(item: Item): ItemDto {
  return {
    id: item.id,
    title: item.title,
    description: item.description,
    status: item.status,
    priority: item.priority,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
  };
}

function buildWhere(ownerId: string, query: ListItemsQuery): Prisma.ItemWhereInput {
  return {
    ownerId,
    ...(query.status ? { status: query.status } : {}),
    ...(query.search
      ? {
          OR: [
            { title: { contains: query.search, mode: "insensitive" } },
            { description: { contains: query.search, mode: "insensitive" } },
          ],
        }
      : {}),
  };
}

itemsRouter.get("/", validate(listItemsQuerySchema, "query"), async (req: Request, res: Response) => {
  const user = currentUser(req);
  const query = validatedQuery<ListItemsQuery>(res);
  const where = buildWhere(user.id, query);

  const [total, items] = await Promise.all([
    prisma.item.count({ where }),
    prisma.item.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
    }),
  ]);

  const body: Paginated<ItemDto> = {
    data: items.map(toItemDto),
    pagination: { page: query.page, pageSize: query.pageSize, total, totalPages: Math.max(1, Math.ceil(total / query.pageSize)) },
  };
  res.json(body);
});

itemsRouter.get("/:itemId", async (req: Request, res: Response) => {
  const user = currentUser(req);
  // Scope by ownerId so users can never read another user's items.
  const item = await prisma.item.findFirst({ where: { id: param(req, "itemId"), ownerId: user.id } });
  if (!item) throw notFound("Item not found");
  res.json({ item: toItemDto(item) });
});

itemsRouter.post("/", validate(createItemSchema), async (req: Request, res: Response) => {
  const user = currentUser(req);
  const input = req.body as CreateItemInput;
  const item = await prisma.item.create({
    data: {
      ownerId: user.id,
      title: input.title,
      description: input.description ?? null,
      status: input.status,
      priority: input.priority,
    },
  });
  res.status(201).json({ item: toItemDto(item) });
});

itemsRouter.patch("/:itemId", validate(updateItemSchema), async (req: Request, res: Response) => {
  const user = currentUser(req);
  const input = req.body as UpdateItemInput;

  const existing = await prisma.item.findFirst({ where: { id: param(req, "itemId"), ownerId: user.id } });
  if (!existing) throw notFound("Item not found");

  const item = await prisma.item.update({
    where: { id: existing.id },
    data: {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      ...(input.priority !== undefined ? { priority: input.priority } : {}),
    },
  });
  res.json({ item: toItemDto(item) });
});

itemsRouter.delete("/:itemId", async (req: Request, res: Response) => {
  const user = currentUser(req);
  const existing = await prisma.item.findFirst({ where: { id: param(req, "itemId"), ownerId: user.id } });
  if (!existing) throw notFound("Item not found");
  await prisma.item.delete({ where: { id: existing.id } });
  res.status(204).send();
});
