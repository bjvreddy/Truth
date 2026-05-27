export interface LocalizedString {
  en: string;
  te?: string;
  hi?: string;
}

export interface Category {
  id: string;
  name: LocalizedString;
  slug: string;
  description?: LocalizedString;
  sort_order: number;
  is_active: boolean;
}

export interface ArticleMedia {
  id: string;
  media_type: 'youtube' | 'audio' | 'image_gallery';
  title?: LocalizedString;
  description?: LocalizedString;
  youtube_video_id?: string;
  youtube_start_time?: number;
  youtube_end_time?: number;
  audio_file_url?: string;
  audio_duration_seconds?: number;
  image_urls?: string[];
  display_position: 'top' | 'inline' | 'bottom' | 'sidebar';
  sort_order: number;
  is_active: boolean;
}

export interface Hotspot {
  id: string;
  x: number; // Percentage 0-100
  y: number; // Percentage 0-100
  width: number; // Percentage 0-100
  height: number; // Percentage 0-100
  htmlContent: string;
}

export interface MagazineArticle {
  id: string;
  article_number: number;
  page_start: number;
  page_end: number;
  title: LocalizedString;
  author?: string;
  excerpt?: LocalizedString;
  read_time_minutes: number;
  is_featured: boolean;
  is_premium: boolean;
  featured_image_url?: string;
  content_text?: LocalizedString;
  sort_order: number;
  media: ArticleMedia[];
  hotspots?: Hotspot[];
}

export interface Magazine {
  id: string;
  title: LocalizedString;
  subtitle?: LocalizedString;
  slug: string;
  edition_number: number;
  edition_date: string;
  category?: Category;
  tags: string[];
  cover_image_url?: string;
  cover_image_thumbnail_url?: string;
  pdf_url?: string;
  pdf_page_count: number;
  pdf_file_size_bytes?: number;
  is_premium: boolean;
  status: 'draft' | 'review' | 'published' | 'archived';
  published_at?: string;
  article_count?: number;
  articles?: MagazineArticle[];
}

export interface SubscriptionPlan {
  id: string;
  slug: string;
  name: LocalizedString;
  description?: LocalizedString;
  price_monthly?: number;
  price_yearly?: number;
  price_lifetime?: number;
  currency: string;
  duration_days: number;
  tier_level: number;
  max_articles_per_month?: number;
  is_active: boolean;
  is_default?: boolean;
  is_trial?: boolean;
  sort_order: number;
}

export interface UserSubscription {
  id: string;
  plan: SubscriptionPlan;
  status: 'active' | 'past_due' | 'canceled' | 'expired' | 'trialing';
  start_date: string;
  end_date?: string;
  auto_renew: boolean;
  articles_read_this_month: number;
  is_active: boolean;
}
