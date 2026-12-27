import { z } from "zod";

export const ITEM_STATUSES = ["BACKLOG", "IN_PROGRESS", "DONE"] as const;
export type ItemStatus = (typeof ITEM_STATUSES)[number];

export const ITEM_PRIORITIES = ["LOW", "MEDIUM", "HIGH"] as const;
export type ItemPriority = (typeof ITEM_PRIORITIES)[number];

export const ITEM_STATUS_LABELS: Record<ItemStatus, string> = {
  BACKLOG: "Backlog",
  IN_PROGRESS: "In progress",
  DONE: "Done",
};

export const ITEM_PRIORITY_LABELS: Record<ItemPriority, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
};

const email = z
  .string()
  .trim()
  .toLowerCase()
  .email("Enter a valid email address")
  .max(254, "Email is too long");

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password must be at most 72 characters")
  .regex(/[A-Za-z]/, "Password must contain a letter")
  .regex(/[0-9]/, "Password must contain a number");

const nameSchema = z.string().trim().min(2, "Name must be at least 2 characters").max(80, "Name is too long");

// ---------- Auth ----------

export const registerSchema = z.object({
  name: nameSchema,
  email,
  password: passwordSchema,
});
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Password is required").max(72),
});
export type LoginInput = z.infer<typeof loginSchema>;

// ---------- Items ----------

export const createItemSchema = z.object({
  title: z.string().trim().min(2, "Title must be at least 2 characters").max(120, "Title is too long"),
  description: z.string().trim().max(2000, "Description is too long").optional().nullable(),
  status: z.enum(ITEM_STATUSES).default("BACKLOG"),
  priority: z.enum(ITEM_PRIORITIES).default("MEDIUM"),
});
export type CreateItemInput = z.infer<typeof createItemSchema>;
/** Shape of the form before defaults are applied (used by React Hook Form). */
export type CreateItemFormInput = z.input<typeof createItemSchema>;

export const updateItemSchema = z
  .object({
    title: z.string().trim().min(2, "Title must be at least 2 characters").max(120, "Title is too long"),
    description: z.string().trim().max(2000, "Description is too long").nullable(),
    status: z.enum(ITEM_STATUSES),
    priority: z.enum(ITEM_PRIORITIES),
  })
  .partial()
  .refine((value) => Object.keys(value).length > 0, { message: "Provide at least one field to update" });
export type UpdateItemInput = z.infer<typeof updateItemSchema>;

const optionalEnum = <T extends readonly [string, ...string[]]>(values: T) =>
  z
    .union([z.enum(values), z.literal("")])
    .optional()
    .transform((v) => (v === "" ? undefined : v));

export const listItemsQuerySchema = z.object({
  search: z.string().trim().max(120).optional(),
  status: optionalEnum(ITEM_STATUSES),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
});
export type ListItemsQuery = z.infer<typeof listItemsQuerySchema>;
export type ListItemsQueryInput = z.input<typeof listItemsQuerySchema>;
