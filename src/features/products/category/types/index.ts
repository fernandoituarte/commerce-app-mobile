import { PaginationParams } from "@/shared/types/api";
import { Tag } from "@/features/products/tags/types";

export interface Categories {
  items: Category[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
  hasMore: boolean;
}

export interface Category {
  id:          string;
  name:        string;
  description?: string;
  isActive:    boolean;
  deletedAt:   Date | null;
  ui?:         UI | null;
  tags:        Tag[];
  /** Whether products in this category count toward a scheduled slot's kitchen-capacity cap (drinks/pre-prepared items should be false). */
  countsTowardKitchenCapacity: boolean;
}

export interface UI {
  backgroundColor?: string;
  textColor?:       string;
  badge?:           string;
  highlight?:       boolean;
  sortOrder?:       number;
}

export interface CategoriesFilters extends PaginationParams {}
