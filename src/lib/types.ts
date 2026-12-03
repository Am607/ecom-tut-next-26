export type SEO = {
  title: string;
  description: string;
  og_image: string | null;
  has_custom_og_image: boolean;
  canonical: string;
  path: string;
  noindex: boolean;
  site_name: string;
};

export type ImageRef = { url: string; alt: string } | null;
export type CategoryMini = { id: number; name: string; slug: string };
export type Brand = { id: number; name: string; slug: string; logo: string | null };
export type Crumb = { name: string; path: string };

export type Category = CategoryMini & { image: string | null; parent: CategoryMini | null; product_count: number };
export type CategoryDetail = Category & {
  description: string;
  description_html: string;
  children: CategoryMini[];
  breadcrumbs: Crumb[];
  updated_at: string;
  seo: SEO;
};

export type ProductCard = {
  id: number;
  name: string;
  slug: string;
  short_description: string;
  price: string;
  sale_price: string | null;
  final_price: string;
  discount_percent: number;
  on_sale: boolean;
  in_stock: boolean;
  stock: number;
  is_featured: boolean;
  image: ImageRef;
  category: CategoryMini;
  brand: Brand | null;
};

export type ProductDetail = ProductCard & {
  description: string;
  description_html: string;
  images: { id: number; url: string; alt: string; is_primary: boolean }[];
  sku: string;
  gtin: string;
  breadcrumbs: Crumb[];
  currency: string;
  created_at: string;
  updated_at: string;
  seo: SEO;
  related: ProductCard[];
};

export type Paginated<T> = {
  count: number;
  total_pages: number;
  page: number;
  page_size: number;
  next: number | null;
  previous: number | null;
  results: T[];
};

export type Banner = { id: number; title: string; subtitle: string; cta_label: string; link: string; image: string };

export type BlogCategory = { id: number; name: string; slug: string; post_count: number };
export type BlogCategoryDetail = BlogCategory & { description: string; updated_at: string; seo: SEO };
export type Tag = { id: number; name: string; slug: string };

export type PostCard = {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  cover_image: string | null;
  cover_alt: string;
  category: BlogCategory | null;
  author: { name: string } | null;
  reading_time: number;
  is_featured: boolean;
  published_at: string;
  updated_at: string;
};

export type TocItem = { id: string; title: string; level: number; children: TocItem[] };

export type PostDetail = PostCard & {
  body_html: string;
  toc: TocItem[];
  tags: Tag[];
  related_products: ProductCard[];
  related_posts: PostCard[];
  seo: SEO;
};

export type Page = { id: number; title: string; slug: string; body_html: string; updated_at: string; seo: SEO };

export type SiteSettings = {
  site_name: string;
  tagline: string;
  default_meta_description: string;
  default_og_image: string | null;
  logo: string | null;
  contact_email: string;
  contact_phone: string;
  address: string;
  twitter_handle: string;
  social_links: string[];
  free_shipping_threshold: string;
  shipping_fee: string;
  currency: string;
  footer_pages: { title: string; slug: string }[];
  updated_at: string;
};

export type Home = {
  banners: Banner[];
  categories: Category[];
  featured: ProductCard[];
  new_arrivals: ProductCard[];
  on_sale: ProductCard[];
  brands: Brand[];
  latest_posts: PostCard[];
};

export type SitemapData = {
  products: { slug: string; updated_at: string; images: string[] }[];
  categories: { slug: string; updated_at: string }[];
  brands: { slug: string; updated_at: string }[];
  posts: { slug: string; updated_at: string }[];
  blog_categories: { slug: string; updated_at: string }[];
  pages: { slug: string; updated_at: string }[];
};

// ----- user data -----
export type User = { id: number; email: string; first_name: string; last_name: string; phone: string; date_joined: string };

export type CartItem = { id: number; product: ProductCard; quantity: number; subtotal: string };
export type Cart = {
  id: number;
  items: CartItem[];
  item_count: number;
  subtotal: string;
  shipping_fee: string;
  total: string;
  free_shipping_threshold: string;
};

export type WishlistItem = { id: number; product: ProductCard; created_at: string };

export type OrderStatus = "pending" | "paid" | "processing" | "shipped" | "delivered" | "cancelled";
export type OrderSummary = {
  id: number;
  order_number: string;
  status: OrderStatus;
  status_display: string;
  total: string;
  item_count: number;
  created_at: string;
};
export type OrderDetail = OrderSummary & {
  items: { id: number; product_name: string; product_slug: string; sku: string; unit_price: string; quantity: number; subtotal: string; image: ImageRef }[];
  full_name: string;
  email: string;
  phone: string;
  address_line1: string;
  address_line2: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  notes: string;
  payment_method: string;
  payment_method_display: string;
  subtotal: string;
  shipping_fee: string;
  can_cancel: boolean;
  updated_at: string;
};
