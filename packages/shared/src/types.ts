import type { ItemPriority, ItemStatus } from "./schemas.js";

export interface UserDto {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface ItemDto {
  id: string;
  title: string;
  description: string | null;
  status: ItemStatus;
  priority: ItemPriority;
  createdAt: string;
  updatedAt: string;
}

export interface Paginated<T> {
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface AuthResponseDto {
  user: UserDto;
}
