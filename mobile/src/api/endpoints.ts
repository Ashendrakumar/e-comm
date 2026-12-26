import * as A from './types';
import { call } from './client';

/** All 54 customer endpoints in the store's docs/MOBILE_API.md. */
export const ENDPOINTS = [
  'POST auth/register/',
  'POST auth/login/',
  'POST auth/logout/',
  'GET auth/me/',
  'PATCH auth/me/',
  'GET auth/me/reviews/',
  'POST auth/change-password/',
  'POST auth/password-reset/',
  'POST auth/password-reset/confirm/',
  'POST auth/delete-account/',
  'GET home/',
  'GET config/',
  'GET banners/',
  'GET banners/{id}/',
  'GET testimonials/',
  'GET testimonials/{id}/',
  'GET products/',
  'GET products/{slug}/',
  'GET products/{slug}/related/',
  'GET products/{slug}/reviews/',
  'POST products/{slug}/reviews/',
  'POST products/{slug}/inquiry/',
  'POST reviews/{id}/helpful/',
  'GET products/compare/',
  'GET products/search-suggestions/',
  'GET categories/',
  'GET categories/tree/',
  'GET categories/{slug}/',
  'GET brands/',
  'GET brands/{slug}/',
  'GET wishlist/',
  'POST wishlist/',
  'GET wishlist/ids/',
  'DELETE wishlist/{product_id}/',
  'POST wishlist/sync/',
  'GET services/',
  'GET services/{slug}/',
  'POST services/{slug}/inquiry/',
  'GET serving-areas/',
  'GET serving-areas/{slug}/',
  'GET serving-areas/check/',
  'GET service-availability/',
  'GET service-availability/{id}/',
  'GET faqs/',
  'GET pages/',
  'GET pages/{slug}/',
  'GET blog/categories/',
  'GET blog/categories/{slug}/',
  'GET blog/posts/',
  'GET blog/posts/{slug}/',
  'GET blog/posts/{slug}/comments/',
  'POST blog/posts/{slug}/comments/',
  'POST contact/',
  'POST newsletter/',
] as const;
export type EndpointKey = (typeof ENDPOINTS)[number];

export interface ProductFilters {
  search?: string;
  category?: string;
  brand?: string;
  min_price?: string;
  max_price?: string;
  condition?: string;
  color?: string;
  min_rating?: string;
  min_discount?: string;
  in_stock?: boolean;
  on_sale?: boolean;
  new_arrival?: boolean;
  featured?: boolean;
  trending?: boolean;
  ids?: string;
  ordering?: string;
}
export interface Person {
  name?: string;
  email?: string;
}

export const api = {
  // Accounts
  register: (body: { email: string; password: string; first_name?: string; last_name?: string }) =>
    call<A.Session>('POST auth/register/', { body }),
  login: (login: string, password: string) =>
    call<A.Session>('POST auth/login/', { body: { login, password } }),
  logout: () => call<void>('POST auth/logout/'),
  me: () => call<A.User>('GET auth/me/'),
  updateMe: (body: Partial<Pick<A.User, 'email' | 'first_name' | 'last_name'>>) =>
    call<A.User>('PATCH auth/me/', { body }),
  myReviews: (page = 1) => call<A.Paged<A.MyReview>>('GET auth/me/reviews/', { query: { page } }),
  changePassword: (old_password: string, new_password: string) =>
    call<A.Session>('POST auth/change-password/', { body: { old_password, new_password } }),
  requestReset: (email: string) => call<A.Detail>('POST auth/password-reset/', { body: { email } }),
  confirmReset: (body: { uid: string; token: string; new_password: string }) =>
    call<A.Session>('POST auth/password-reset/confirm/', { body }),
  deleteAccount: (password: string) => call<void>('POST auth/delete-account/', { body: { password } }),

  // Home and settings
  home: () => call<A.Home>('GET home/'),
  config: () => call<A.Config>('GET config/'),
  banners: (type?: string) => call<A.Banner[]>('GET banners/', { query: { type } }),
  banner: (id: number) => call<A.Banner>('GET banners/{id}/', { params: { id } }),
  testimonials: () => call<A.Testimonial[]>('GET testimonials/'),
  testimonial: (id: number) => call<A.Testimonial>('GET testimonials/{id}/', { params: { id } }),

  // Catalogue
  products: (filters: ProductFilters, page = 1) =>
    call<A.Paged<A.ProductCard>>('GET products/', { query: { ...filters, page } }),
  product: (slug: string) => call<A.ProductDetail>('GET products/{slug}/', { params: { slug } }),
  related: (slug: string) => call<A.Related>('GET products/{slug}/related/', { params: { slug } }),
  reviews: (slug: string, sort: string, page = 1) =>
    call<A.Paged<A.Review>>('GET products/{slug}/reviews/', { params: { slug }, query: { sort, page } }),
  addReview: (
    slug: string,
    body: Person & { rating: number; content: string; title?: string; pros?: string; cons?: string },
  ) => call<A.Detail>('POST products/{slug}/reviews/', { params: { slug }, body }),
  productInquiry: (slug: string, body: Person & { message: string; phone?: string }) =>
    call<A.Detail>('POST products/{slug}/inquiry/', { params: { slug }, body }),
  helpful: (id: number) =>
    call<{ helpful_count: number; counted: boolean }>('POST reviews/{id}/helpful/', { params: { id } }),
  compare: (ids: string[]) => call<A.Comparison>('GET products/compare/', { query: { ids: ids.join(',') } }),
  suggest: (q: string) => call<A.Suggestions>('GET products/search-suggestions/', { query: { q } }),
  categories: (query: { root?: boolean; parent?: string; featured?: boolean; search?: string }, page = 1) =>
    call<A.Paged<A.Category>>('GET categories/', { query: { ...query, page } }),
  categoryTree: () => call<A.CategoryNode[]>('GET categories/tree/'),
  category: (slug: string) => call<A.CategoryDetail>('GET categories/{slug}/', { params: { slug } }),
  brands: (query: { featured?: boolean; search?: string }, page = 1) =>
    call<A.Paged<A.Brand>>('GET brands/', { query: { ...query, page } }),
  brand: (slug: string) => call<A.Brand>('GET brands/{slug}/', { params: { slug } }),

  // Wishlist (signed in)
  wishlist: (page = 1) =>
    call<A.Paged<{ product: A.ProductCard; added_at: string }>>('GET wishlist/', { query: { page } }),
  wishlistIds: () => call<string[]>('GET wishlist/ids/'),
  addWish: (product_id: string) =>
    call<{ detail: string; ids: string[] }>('POST wishlist/', { body: { product_id } }),
  removeWish: (product_id: string) => call<void>('DELETE wishlist/{product_id}/', { params: { product_id } }),
  syncWishlist: (product_ids: string[]) => call<string[]>('POST wishlist/sync/', { body: { product_ids } }),

  // Services, areas, help
  services: (featured?: boolean) => call<A.Service[]>('GET services/', { query: { featured } }),
  service: (slug: string) => call<A.ServiceDetail>('GET services/{slug}/', { params: { slug } }),
  serviceInquiry: (slug: string, body: Person & { message: string; phone?: string; city?: string }) =>
    call<A.Detail>('POST services/{slug}/inquiry/', { params: { slug }, body }),
  areas: () => call<A.Area[]>('GET serving-areas/'),
  area: (slug: string) => call<A.AreaDetail>('GET serving-areas/{slug}/', { params: { slug } }),
  checkPincode: (pincode: string) =>
    call<A.PincodeResult>('GET serving-areas/check/', { query: { pincode } }),
  availability: (area?: string) => call<A.Availability[]>('GET service-availability/', { query: { area } }),
  availabilityItem: (id: number) =>
    call<A.Availability>('GET service-availability/{id}/', { params: { id } }),
  faqs: () => call<A.FaqGroup[]>('GET faqs/'),
  pages: () => call<A.PageLink[]>('GET pages/'),
  page: (slug: string) => call<A.PageDetail>('GET pages/{slug}/', { params: { slug } }),

  // Blog and forms
  blogCategories: () => call<A.BlogCategory[]>('GET blog/categories/'),
  blogCategory: (slug: string) => call<A.BlogCategory>('GET blog/categories/{slug}/', { params: { slug } }),
  posts: (
    query: { category?: string; tag?: string; featured?: boolean; search?: string; ordering?: string },
    page = 1,
  ) => call<A.Paged<A.BlogPost>>('GET blog/posts/', { query: { ...query, page } }),
  post: (slug: string) => call<A.BlogPostDetail>('GET blog/posts/{slug}/', { params: { slug } }),
  comments: (slug: string, page = 1) =>
    call<A.Paged<A.Comment>>('GET blog/posts/{slug}/comments/', { params: { slug }, query: { page } }),
  addComment: (slug: string, body: Person & { content: string }) =>
    call<A.Detail>('POST blog/posts/{slug}/comments/', { params: { slug }, body }),
  contact: (body: Person & { subject: string; message: string; phone?: string; inquiry_type?: string }) =>
    call<A.Detail>('POST contact/', { body }),
  newsletter: (email: string) => call<A.Detail>('POST newsletter/', { body: { email } }),
};
