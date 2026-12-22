export interface ApiResponse<T> {
  success: true;
  data: T;
  message: string;
  meta?: { page: number; limit: number; total: number; totalPages: number };
}

export interface ApiError {
  success: false;
  error: { code: string; message: string; details: unknown };
}

export interface ListMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ProductRef {
  id: string;
  code: string;
  name: string;
}

export interface Chapter {
  id: string;
  productId: string;
  name: string;
  slug: string;
  tagline: string | null;
  summary: string | null;
  highlights: string[] | null;
  subdomainUrl: string | null;
  productCode: string | null;
  accent: "brass" | "steel" | "terracotta";
  image: string | null;
  sortOrder: number;
  status: "ACTIVE" | "INACTIVE";
  createdAt: string;
  updatedAt: string;
}

export interface Service {
  id: string;
  productId: string;
  title: string;
  slug: string;
  shortDescription: string | null;
  description: string | null;
  icon: string | null;
  image: string | null;
  sortOrder: number;
  status: "ACTIVE" | "INACTIVE";
  createdAt: string;
  updatedAt: string;
}
