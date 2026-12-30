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

export type AdminRole = "SUPER_ADMIN" | "PRODUCT_ADMIN" | "EDITOR" | "AUTHOR";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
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
  role: AdminRole;
  productId: string | null;
  status: "ACTIVE" | "DISABLED";
  lastLoginAt: string | null;
  mustChangePassword: boolean;
  createdAt: string;
  updatedAt: string;
  product?: ProductRef | null;
}

export type ArticleStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";
export type ArticleReviewStatus = "NONE" | "PENDING" | "CHANGES_REQUESTED" | "APPROVED";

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
  seoTitle: string | null;
  seoTitleId: string | null;
  seoDescription: string | null;
  seoDescriptionId: string | null;
  ogImage: string | null;
  previewToken?: string | null;
  reviewStatus: ArticleReviewStatus;
  submittedBy: string | null;
  submittedAt: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  reviewNote: string | null;
  status: ArticleStatus;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  product?: ProductRef;
  author?: { id: string; name: string; email?: string } | null;
}

export interface ArticleRevisionSnapshot {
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
  seoTitle: string | null;
  seoTitleId: string | null;
  seoDescription: string | null;
  seoDescriptionId: string | null;
  ogImage: string | null;
}

export interface ArticleRevision {
  id: string;
  articleId: string;
  editorId: string | null;
  snapshot: ArticleRevisionSnapshot;
  createdAt: string;
  editor?: { id: string; name: string } | null;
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
  leads: {
    total: number;
    NEW: number;
    byStatus?: Record<string, number>;
    overdueFollowUps?: number;
    newThisWeek?: number;
    withoutOwner?: number;
  };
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
  altText: string | null;
  folder: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface SocialLink {
  label: string;
  url: string;
}

export interface SiteSettings {
  id?: string | null;
  productId?: string;
  contactEmail: string | null;
  contactPhone: string | null;
  contactAddressEn: string | null;
  contactAddressId: string | null;
  socialLinks: SocialLink[];
  updatedAt?: string | null;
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

export type LeadStatus =
  | "NEW"
  | "CONTACTED"
  | "QUALIFIED"
  | "PROPOSAL"
  | "CLOSED"
  | "LOST"
  | "SPAM";

export type LeadPriority = "LOW" | "NORMAL" | "HIGH" | "URGENT";

export interface LeadOwnerRef {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
}

export type LeadActivityType =
  | "NOTE"
  | "CALL"
  | "EMAIL"
  | "WHATSAPP"
  | "TASK"
  | "STATUS"
  | "SYSTEM";

export interface LeadActivity {
  id: string;
  leadId: string;
  actorId: string | null;
  type: LeadActivityType;
  body: string | null;
  meta: Record<string, unknown>;
  createdAt: string;
  actor?: { id: string; name: string; email?: string } | null;
}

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
  ownerId: string | null;
  priority: LeadPriority;
  tags: string[];
  followUpAt: string | null;
  lastContactedAt: string | null;
  firstResponseAt: string | null;
  consentAt: string | null;
  tracking: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  product?: ProductRef;
  leadType?: Pick<LeadType, "id" | "code" | "name">;
  owner?: LeadOwnerRef | null;
  activities?: LeadActivity[];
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
