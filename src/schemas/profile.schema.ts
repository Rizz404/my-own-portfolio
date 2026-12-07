import { z } from "zod";
import { LanguageCode } from "@/types/api";
import { SocialPlatform } from "@/types/profile";

const optionalText = (max?: number) =>
  (max ? z.string().max(max, "Text is too long") : z.string()).nullable().optional();

// * Mirror dari ProfileTranslationRequest di src/types/profile.ts
export const profileTranslationRequestSchema = z.object({
  locale: z.enum(LanguageCode),
  role: optionalText(255),
  heroDescription: optionalText(),
  aboutTitle: optionalText(255),
  aboutHighlight: optionalText(255),
  aboutBody: optionalText(),
  availability: optionalText(),
  location: optionalText(255),
  responseTime: optionalText(255),
  openTo: optionalText(255),
  footerDescription: optionalText(),
});

export const socialLinkSchema = z.object({
  platform: z.enum(SocialPlatform),
  url: z.string().min(1, "URL is required").max(512, "URL is too long"),
  label: z.string().max(100, "Label is too long").nullable(),
  order: z.number().int().nullable(),
});

// * Mirror dari ProfileRequest di src/types/profile.ts
export const profileRequestSchema = z.object({
  displayName: z.string().min(1, "Display name is required").max(255, "Name is too long"),
  email: z.email("Invalid email").nullable().optional(),
  avatarUrl: z.url("Invalid avatar URL").nullable().optional(),
  cvUrl: z.url("Invalid CV URL").nullable().optional(),
  galleryImages: z.array(z.url("Invalid image URL")).nullable().optional(),
  socialLinks: z.array(socialLinkSchema).nullable().optional(),
  translations: z
    .array(profileTranslationRequestSchema)
    .min(1, "At least one translation is required")
    .refine((translations) => translations.some((t) => t.locale === LanguageCode.en), {
      message: "English translation is required",
    }),
});

export type ProfileRequestInput = z.infer<typeof profileRequestSchema>;
