export interface Crumb { label: string; href?: string; }
export interface PageData {
  id: number;
  slug: string;            // leading+trailing slash, decoded Hebrew
  kind: 'service' | 'article';
  lang?: 'he' | 'en';       // page language; defaults to 'he' (sets <html lang/dir> + UI strings)
  metaTitle: string;
  metaDesc?: string;
  canonical?: string;
  canonicalTo?: string;     // consolidate duplicate-content pages to this canonical path
  h1: string;
  heroImage?: string;
  heroAlt?: string;
  sidebar?: string;
  breadcrumbs?: Crumb[];
  date?: string;
  modified?: string;
  noindex?: boolean;
  reviewsSlider?: boolean;  // render the Google-reviews slider above the content
  content: string;
}
