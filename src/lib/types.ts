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

export interface AuthProduct {
  id: string;
  code: string;
  name: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "SUPER_ADMIN" | "PRODUCT_ADMIN";
  productId: string | null;
  status: string;
  lastLoginAt: string | null;
  mustChangePassword: boolean;
  product: AuthProduct | null;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: "SUPER_ADMIN" | "PRODUCT_ADMIN";
  productId: string | null;
  status: "ACTIVE" | "DISABLED";
  lastLoginAt: string | null;
  mustChangePassword: boolean;
  createdAt: string;
  updatedAt: string;
  product?: ProductRef | null;
}

export type ArticleStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export interface Article {
  id: string;
  productId: string;
  authorId: string | null;
  title: string;
  titleId: string | null;
  slug: string;
  excerpt: string | null;
  excerptId: string | null;
  content: string | null;
  contentId: string | null;
  coverImage: string | null;
  status: ArticleStatus;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  product?: ProductRef;
  author?: { id: string; name: string; email?: string } | null;
}

export interface AdminStats {
  productId: string | null;
  allProducts: boolean;
  articles: { total: number; DRAFT: number; PUBLISHED: number; ARCHIVED: number };
  pages: number;
  services: number;
  industries: number;
  faqs: number;
  media: { total: number; bytes: number };
  admins: number;
  chapters: number;
  leads: { total: number; NEW: number };
}

export interface Media {
  id: string;
  productId: string;
  uploaderId: string | null;
  fileName: string;
  fileKey: string;
  mimeType: string;
  size: number;
  url: string;
  createdAt: string;
  updatedAt: string;
}

export interface LeadFieldDef {
  key: string;
  label: string;
  type: "string" | "text" | "enum" | "multi_enum" | "boolean" | "number";
  required: boolean;
  maxLength?: number;
  minItems?: number;
  options?: string[];
}

export interface LeadType {
  id: string;
  productId: string | null;
  code: string;
  name: string;
  description: string | null;
  fieldSchema: {
    core?: { emailRequired?: boolean };
    fields: LeadFieldDef[];
  };
  sortOrder: number;
  status: "ACTIVE" | "INACTIVE";
  createdAt: string;
  updatedAt: string;
  product?: ProductRef;
}

export type LeadStatus = "NEW" | "CONTACTED" | "QUALIFIED" | "CLOSED" | "SPAM";

export interface Lead {
  id: string;
  productId: string;
  leadTypeId: string;
  name: string;
  email: string | null;
  whatsapp: string;
  message: string | null;
  details: Record<string, unknown>;
  status: LeadStatus;
  adminNote: string | null;
  sourceUrl: string | null;
  createdAt: string;
  updatedAt: string;
  product?: ProductRef;
  leadType?: Pick<LeadType, "id" | "code" | "name">;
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

export interface Client {
  id: string;
  productId: string;
  name: string;
  logoUrl: string;
  sortOrder: number;
  status: "ACTIVE" | "INACTIVE";
  createdAt: string;
  updatedAt: string;
  product?: ProductRef;
}

export interface TeamMember {
  id: string;
  productId: string;
  name: string;
  roleEn: string;
  roleId: string;
  photoUrl: string | null;
  sortOrder: number;
  status: "ACTIVE" | "INACTIVE";
  createdAt: string;
  updatedAt: string;
  product?: ProductRef;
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

export interface AuditLogEntry {
  id: string;
  userId: string | null;
  productId: string | null;
  action: string;
  entity: string;
  entityId: string | null;
  metadata: Record<string, unknown> | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
  user?: { id: string; name: string; email: string } | null;
  product?: ProductRef | null;
}
