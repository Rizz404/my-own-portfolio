import type { LanguageCode } from "./api";

// * String enum, sama kayak ProjectStatus - backend kirim/terima nama konstannya
export enum SocialPlatform {
  GITHUB = "GITHUB",
  LINKEDIN = "LINKEDIN",
  WHATSAPP = "WHATSAPP",
  INSTAGRAM = "INSTAGRAM",
  X = "X",
  EMAIL = "EMAIL",
  WEBSITE = "WEBSITE",
  OTHER = "OTHER",
}

export interface SocialLink {
  platform: SocialPlatform;
  url: string;
  label: string | null;
  order: number | null;
}

// * Profil publik pemilik portfolio (GET /profile). Field terjemahan sudah di-resolve
// sesuai Accept-Language, sama kayak resource lain.
export interface Profile {
  id: string;
  displayName: string;
  email: string | null;
  avatarUrl: string | null;
  cvUrl: string | null;
  galleryImages: string[] | null;
  socialLinks: SocialLink[] | null;
  resolvedLocale: string;
  role: string | null;
  heroDescription: string | null;
  aboutTitle: string | null;
  aboutHighlight: string | null;
  aboutBody: string | null;
  availability: string | null;
  location: string | null;
  responseTime: string | null;
  openTo: string | null;
  footerDescription: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProfileTranslationRequest {
  locale: LanguageCode;
  role?: string | null;
  heroDescription?: string | null;
  aboutTitle?: string | null;
  aboutHighlight?: string | null;
  aboutBody?: string | null;
  availability?: string | null;
  location?: string | null;
  responseTime?: string | null;
  openTo?: string | null;
  footerDescription?: string | null;
}

// * PUT /profile: nilai akhir yang diinginkan. avatarUrl/cvUrl/galleryImages yang dihapus dari
// request ikut dihapus dari Cloudinary oleh backend; file yang di-upload menggantikan avatar/CV
// dan ditambahkan di akhir gallery.
export interface ProfileRequest {
  displayName: string;
  email?: string | null;
  avatarUrl?: string | null;
  cvUrl?: string | null;
  galleryImages?: string[] | null;
  socialLinks?: SocialLink[] | null;
  translations: ProfileTranslationRequest[];
}

export interface ProfileMultipartRequest {
  profileRequest: ProfileRequest;
  avatarFile?: File;
  cvFile?: File;
  galleryFiles?: File[];
}
