export type Money = string; // decimal string in INR, exactly as the API sends it

export interface ProductCard {
  id: string;
  name: string;
  slug: string;
  sku: string;
  brand: string | null;
  brand_slug: string | null;
  category: string;
  category_slug: string;
  price: Money;
  sale_price: Money | null;
  effective_price: Money;
  discount_percent: number;
  condition: string;
  is_in_stock: boolean;
  average_rating: number;
  review_count: number;
  is_featured: boolean;
  is_trending: boolean;
  is_new_arrival: boolean;
  primary_image: string | null;
  is_wishlisted: boolean;
}
export interface Review {
  id: number;
  name: string;
  rating: number;
  title: string;
  content: string;
  pros: string;
  cons: string;
  is_verified_purchase: boolean;
  helpful_count: number;
  created_at: string;
}
export interface MyReview extends Review {
  is_approved: boolean;
  product: { id: string; name: string; slug: string };
}
export interface Variant {
  id: number;
  name: string;
  sku: string;
  price_modifier: Money;
  price: Money;
  stock: number;
  image: string | null;
  color_code: string;
}
export interface Crumb {
  name: string;
  slug: string;
}
export interface ProductDetail extends ProductCard {
  short_description: string;
  description: string;
  stock: number;
  is_low_stock: boolean;
  savings_amount: Money;
  warranty: string;
  color: string;
  weight: string | null;
  images: { image: string; alt_text: string; is_primary: boolean; order: number }[];
  specifications: { name: string; value: string }[];
  variants: Variant[];
  faqs: { question: string; answer: string }[];
  rating_distribution: { stars: number; count: number; percent: number }[];
  reviews: Review[];
  breadcrumbs: Crumb[];
  web_url: string;
}
export interface Related {
  related: ProductCard[];
  frequently_viewed_together: ProductCard[];
  popular_in_category: ProductCard[];
  same_brand: ProductCard[];
}
export interface Comparison {
  products: ProductCard[];
  general_rows: CompareRow[];
  spec_rows: CompareRow[];
  best_price: Money | null;
  price_differs: boolean;
  max_products: number;
}
export interface CompareRow {
  label: string;
  values: (string | null)[];
  differs: boolean;
}
export interface Category {
  id: number;
  name: string;
  slug: string;
  parent: number | null;
  parent_slug: string | null;
  icon: string;
  color: string;
  description: string;
  image: string | null;
  banner: string | null;
  banner_mobile: string | null;
  is_featured: boolean;
  product_count: number;
}
export interface CategoryNode extends Category {
  children: CategoryNode[];
}
export interface CategoryDetail extends Category {
  breadcrumbs: Crumb[];
  children: { id: number; name: string; slug: string; icon: string; image: string | null }[];
}
export interface Brand {
  id: number;
  name: string;
  slug: string;
  logo: string | null;
  website: string;
  description: string;
  is_featured: boolean;
}
export interface Suggestions {
  products: ProductCard[];
  categories: Crumb[];
  brands: Crumb[];
}
export interface Banner {
  id: number;
  title: string;
  subtitle: string;
  image: string | null;
  mobile_image: string | null;
  link: string;
  button_text: string;
  banner_type: string;
  badge_text: string;
}
export interface Testimonial {
  id: number;
  name: string;
  designation: string;
  avatar: string | null;
  content: string;
  rating: number;
}
export interface Service {
  id: number;
  title: string;
  slug: string;
  icon: string;
  short_description: string;
  image: string | null;
  color: string;
  price_info: string;
  is_featured: boolean;
}
export interface Feature {
  icon: string;
  title: string;
  description: string;
}
export interface ServiceDetail extends Service {
  description: string;
  banner: string | null;
  cta_text: string;
  cta_link: string;
  features: Feature[];
}
export interface Availability extends Feature {
  id: number;
}
export interface Area {
  id: number;
  city: string;
  slug: string;
  state: string;
  is_featured: boolean;
}
export interface AreaDetail extends Area {
  description: string;
  contact_phone: string;
  contact_email: string;
  address: string;
  pincodes: string[];
  map_embed: string;
  available_services: Availability[];
}
export interface PincodeResult {
  pincode: string;
  serviceable: boolean;
  areas: Area[];
}
export interface FaqGroup {
  name: string;
  slug: string;
  icon: string;
  faqs: { id: number; question: string; answer: string }[];
}
export interface PageLink {
  title: string;
  slug: string;
  icon: string;
}
export interface PageDetail extends PageLink {
  content: string;
  updated_at: string;
}
export interface BlogCategory {
  id: number;
  name: string;
  slug: string;
  description: string;
  color: string;
  icon: string;
  post_count: number;
}
export interface BlogPost {
  id: number;
  title: string;
  slug: string;
  category: string | null;
  category_slug: string | null;
  author: string;
  featured_image: string | null;
  excerpt: string;
  is_featured: boolean;
  reading_minutes: number;
  views_count: number;
  published_at: string;
}
export interface BlogPostDetail extends BlogPost {
  content: string;
  tags: string[];
  allow_comments: boolean;
  comment_count: number;
  related_posts: BlogPost[];
  updated_at: string;
  web_url: string;
}
export interface Comment {
  id: number;
  name: string;
  content: string;
  created_at: string;
}
export interface Choice {
  value: string;
  label: string;
}
export interface Config {
  store: {
    name: string;
    tagline: string;
    logo: string | null;
    favicon: string | null;
    phone: string;
    whatsapp: string;
    email: string;
    address: string;
    working_hours: string;
  };
  social_links: { platform: string; label: string; url: string }[];
  pages: PageLink[];
  choices: {
    product_condition: Choice[];
    product_ordering: Choice[];
    contact_inquiry_type: Choice[];
    banner_type: Choice[];
  };
}
export interface Home {
  hero_banners: Banner[];
  promo_banners: Banner[];
  featured_categories: Category[];
  featured_brands: Brand[];
  featured_products: ProductCard[];
  trending_products: ProductCard[];
  new_arrivals: ProductCard[];
  deals: ProductCard[];
  services: Service[];
  serving_areas: Area[];
  testimonials: Testimonial[];
  why_choose_us: Feature[];
}
export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  date_joined: string;
}
export interface Session {
  token: string;
  user: User;
}
export interface Paged<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
export interface Detail {
  detail: string;
}
