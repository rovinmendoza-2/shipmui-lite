---
name: add-crud-module
description: Add a new user-scoped CRUD resource to ShipMUI Lite end to end (shared Zod contract, Prisma model, Express routes, Material UI page).
---

# Add a CRUD module (ShipMUI Lite)

Use this skill when asked to add a new resource (for example "Clients", "Projects", "Notes") that belongs to the signed-in user.

## Rules

- The resource is user-scoped: it has `ownerId` and every query filters by it.
- Validation schemas and DTO types live in `packages/shared`.
- Follow the conventions of the existing `items` module.

## Steps

The example adds a `Client` resource.

### 1. Shared contract — `packages/shared/src/schemas.ts`

```ts
export const createClientSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
  email: z.string().trim().toLowerCase().email().optional().nullable(),
  company: z.string().trim().max(120).optional().nullable(),
});
export type CreateClientInput = z.infer<typeof createClientSchema>;
export type CreateClientFormInput = z.input<typeof createClientSchema>;

export const updateClientSchema = createClientSchema
  .partial()
  .refine((v) => Object.keys(v).length > 0, { message: "Provide at least one field to update" });
export type UpdateClientInput = z.infer<typeof updateClientSchema>;

export const listClientsQuerySchema = z.object({
  search: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
});
export type ListClientsQuery = z.infer<typeof listClientsQuerySchema>;
```

Add the DTO to `packages/shared/src/types.ts`:

```ts
export interface ClientDto {
  id: string;
  name: string;
  email: string | null;
  company: string | null;
  createdAt: string;
  updatedAt: string;
}
```

Build shared: `pnpm --filter @shipmui/shared build`.

### 2. Database — `apps/api/prisma/schema.prisma`

```prisma
model Client {
  id        String   @id @default(cuid())
  ownerId   String
  name      String
  email     String?
  company   String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  owner User @relation(fields: [ownerId], references: [id], onDelete: Cascade)

  @@index([ownerId, createdAt])
}
```

Add `clients Client[]` to `User`, then:

```bash
pnpm --filter @shipmui/api db:generate
pnpm --filter @shipmui/api exec prisma migrate dev --name add_clients
```

### 3. API — `apps/api/src/modules/clients/clients.routes.ts`

Follow `modules/items/items.routes.ts`:

- `export const clientsRouter: Router = Router();` and `clientsRouter.use(requireAuth);`
- List: `const user = currentUser(req);` then `where: { ownerId: user.id, ...search }` with pagination, returning `Paginated<ClientDto>`.
- Get/Update/Delete: `findFirst({ where: { id: param(req, "clientId"), ownerId: user.id } })`; throw `notFound("Client not found")` if missing.
- Create: set `ownerId` from the authenticated user, never from the body.
- Validate input with `validate(schema)` / `validate(schema, "query")` and read parsed queries with `validatedQuery<T>(res)`.

Mount in `apps/api/src/app.ts`:

```ts
app.use("/api/clients", clientsRouter);
```

### 4. Web — `apps/web/src/pages/app/ClientsPage.tsx`

Copy the structure of `pages/app/ItemsPage.tsx`: `useQuery` with key `["clients", ...]`, MUI `Table`, search field, `TablePagination`, a create/edit dialog with React Hook Form + `zodResolver` (see `ItemFormDialog.tsx`), a confirm dialog for deletes, `useToast()` notifications and an empty state.

Register the route in `apps/web/src/App.tsx` inside the `/app` shell and add a sidebar entry to `NAV` in `layouts/AppShell.tsx`.

### 5. Tests

- Shared: schema accepts valid input, rejects invalid input, applies defaults.
- API (`apps/api/src/app.test.ts`): 401 when unauthenticated, CRUD happy path, and isolation (user B gets 404 for user A's record).

### 6. Verify

```bash
pnpm typecheck && pnpm lint && pnpm test && pnpm build
```

## Checklist

- [ ] Schema + DTO in `packages/shared`
- [ ] Prisma model with `ownerId` + index, migration created
- [ ] Routes mounted under `/api/...` behind `requireAuth`
- [ ] Every query scoped by `ownerId`
- [ ] UI page, route and sidebar entry
- [ ] All verification commands pass
