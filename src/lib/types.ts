export interface ProductRef {
  id: string;
  code: string;
  name: string;
}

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

export interface ProductRecord {
  id: string;
  code: string;
  name: string;
  domain: string | null;
  description: string | null;
  status: "ACTIVE" | "INACTIVE";
  createdAt: string;
  updatedAt: string;
  adminsCount: number;
  articlesCount: number;
  pagesCount: number;
  servicesCount: number;
  industriesCount: number;
  faqsCount: number;
  mediaCount: number;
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

export interface Article {
  id: string;
  productId: string;
  authorId: string | null;
  title: string;
  /** Indonesian title; null/empty falls back to `title` on /id. */
  titleId: string | null;
  slug: string;
  excerpt: string | null;
  excerptId: string | null;
  content: string | null;
  contentId: string | null;
  coverImage: string | null;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  product?: ProductRef;
  author?: { id: string; name: string; email: string };
}

export interface LandingPage {
  id: string;
  productId: string;
  title: string;
  slug: string;
  content: { sections: Array<{ type: string; data: unknown }> } | null;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  seoTitle: string | null;
  seoDescription: string | null;
  canonicalUrl: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
  ogImage: string | null;
  robotsIndex: boolean;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  product?: ProductRef;
}

export interface Faq {
  id: string;
  productId: string;
  question: string;
  answer: string;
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
  product?: ProductRef;
}

export interface Industry {
  id: string;
  productId: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  sortOrder: number;
  status: "ACTIVE" | "INACTIVE";
  createdAt: string;
  updatedAt: string;
  product?: ProductRef;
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

export type ActionResult<T = undefined> =
  | { ok: true; data?: T }
  | { ok: false; code: string; message: string };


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
}

export interface LeadType {
  id: string;
  productId: string | null;
  code: string;
  name: string;
  description: string | null;
  sortOrder: number;
  status: "ACTIVE" | "INACTIVE";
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
}
