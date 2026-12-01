<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import { isAxiosError } from "axios";
import {
  Loader2 as IconLoader,
  Plus as IconPlus,
  Trash2 as IconTrash2,
  Image as IconImage,
  FileText as IconFileText,
  X as IconX,
} from "@lucide/vue";
import AppAlert from "@/components/shared/AppAlert.vue";
import AppFilePicker from "@/components/shared/AppFilePicker.vue";
import AppButton from "@/components/shared/AppButton.vue";
import AppInput from "@/components/shared/AppInput.vue";
import AppTextarea from "@/components/shared/AppTextarea.vue";
import AppRichTextEditor from "@/components/shared/AppRichTextEditor.vue";
import AppSelect from "@/components/shared/AppSelect.vue";
import AppSkeleton from "@/components/shared/AppSkeleton.vue";
import AppError from "@/components/shared/AppError.vue";
import { useProfileUpdateMutation } from "@/composables/queries/useProfile";
import { profileService } from "@/services/profileService";
import { setAcceptLanguage } from "@/api/axiosClient";
import { useI18nStore } from "@/stores/i18nStores";
import { useZodForm } from "@/composables/useZodForm";
import { useT } from "@/composables/useT";
import { useToast } from "@/composables/useToast";
import { enumStringKeys } from "@/schemas/shared";
import { profileRequestSchema, type ProfileRequestInput } from "@/schemas/profile.schema";
import { SocialPlatform, type Profile, type ProfileRequest } from "@/types/profile";
import { LanguageCode, type ErrorResponse } from "@/types/api";
import { fadeUp } from "@/composables/useMotionPresets";

// * Namespace translation buat view ini, ikutin path file JSON-nya:
// src/locales/<locale>/views/admin/ProfileFormView.json
const t = useT("views.admin.ProfileFormView");
const toast = useToast();
const i18nStore = useI18nStore();

type TranslationKey = Exclude<keyof ProfileRequestInput["translations"][number], "locale">;

// * Field terjemahan yang diedit per locale. `kind` nentuin komponen input-nya.
const translationFields: { key: TranslationKey; kind: "input" | "textarea" | "rich" }[] = [
  { key: "role", kind: "input" },
  { key: "heroDescription", kind: "textarea" },
  { key: "aboutTitle", kind: "input" },
  { key: "aboutHighlight", kind: "input" },
  { key: "aboutBody", kind: "rich" },
  { key: "availability", kind: "textarea" },
  { key: "location", kind: "input" },
  { key: "responseTime", kind: "input" },
  { key: "openTo", kind: "input" },
  { key: "footerDescription", kind: "textarea" },
];
const locales = [LanguageCode.en, LanguageCode.id];

const { values, errors, handleSubmit, reset } = useZodForm(profileRequestSchema, {
  displayName: "",
  email: null,
  avatarUrl: null,
  cvUrl: null,
  galleryImages: [],
  socialLinks: [],
  translations: locales.map((locale) => ({ locale })),
} as ProfileRequestInput);

function translationFor(locale: LanguageCode) {
  return values.translations.find((translation) => translation.locale === locale)!;
}

const platformOptions = enumStringKeys(SocialPlatform).map((key) => ({
  label: key.charAt(0) + key.slice(1).toLowerCase(),
  value: SocialPlatform[key],
}));

function addSocialLink() {
  values.socialLinks = [
    ...(values.socialLinks ?? []),
    { platform: SocialPlatform.GITHUB, url: "", label: null, order: null },
  ];
}

// * File baru yang dipilih; URL yang sudah tersimpan ada di values.avatarUrl/cvUrl/galleryImages
const avatarFile = ref<File>();
const avatarPreview = ref<string | null>(null);
const cvFile = ref<File>();
const galleryFiles = ref<File[]>([]);
const galleryPreviews = ref<string[]>([]);

function setAvatarFile(files: File[]) {
  if (avatarPreview.value) URL.revokeObjectURL(avatarPreview.value);
  avatarFile.value = files[0];
  avatarPreview.value = files[0] ? URL.createObjectURL(files[0]) : null;
}

function removeAvatar() {
  setAvatarFile([]);
  values.avatarUrl = null;
}

function removeCv() {
  cvFile.value = undefined;
  values.cvUrl = null;
}

function addGalleryFiles(files: File[]) {
  galleryFiles.value.push(...files);
  galleryPreviews.value.push(...files.map((file) => URL.createObjectURL(file)));
}

function removeGalleryFile(index: number) {
  URL.revokeObjectURL(galleryPreviews.value[index]!);
  galleryFiles.value.splice(index, 1);
  galleryPreviews.value.splice(index, 1);
}

onUnmounted(() => {
  if (avatarPreview.value) URL.revokeObjectURL(avatarPreview.value);
  galleryPreviews.value.forEach((url) => URL.revokeObjectURL(url));
});

// * GET /profile ngebalikin field terjemahan yang udah di-resolve ke satu locale, jadi buat
// form 2 bahasa fetch-nya dipanggil 2x sambil nukar Accept-Language (pola sama kayak
// ProjectFormView), lalu dikembaliin ke locale UI semula.
const isLoading = ref(true);
const loadError = ref<Error | null>(null);

function pickTranslation(profile: Profile, locale: LanguageCode) {
  return {
    locale,
    ...Object.fromEntries(translationFields.map(({ key }) => [key, profile[key] ?? ""])),
  };
}

async function loadProfile() {
  isLoading.value = true;
  loadError.value = null;
  try {
    setAcceptLanguage("en");
    const en = (await profileService.getProfile()).data;
    setAcceptLanguage("id");
    const id = (await profileService.getProfile()).data;

    reset({
      displayName: en.displayName,
      email: en.email,
      avatarUrl: en.avatarUrl,
      cvUrl: en.cvUrl,
      galleryImages: en.galleryImages ?? [],
      socialLinks: en.socialLinks ?? [],
      translations: [
        pickTranslation(en, LanguageCode.en),
        // * Kalau terjemahan 'id' belum ada, backend fallback ke 'en' - jangan ikut disimpan
        // sebagai 'id' biar gak nyangka itu terjemahan asli.
        id.resolvedLocale === LanguageCode.id
          ? pickTranslation(id, LanguageCode.id)
          : { locale: LanguageCode.id },
      ],
    } as ProfileRequestInput);
  } catch (error) {
    loadError.value = error as Error;
  } finally {
    setAcceptLanguage(i18nStore.currentLocale);
    isLoading.value = false;
  }
}

onMounted(loadProfile);

const updateMutation = useProfileUpdateMutation();

const errorMessage = computed(() => {
  const mutationError = updateMutation.error.value;
  if (!mutationError) return null;
  if (isAxiosError<ErrorResponse>(mutationError)) {
    return mutationError.response?.data?.message ?? mutationError.message;
  }
  return mutationError.message;
});

const isBlank = (value: unknown) => typeof value !== "string" || !value.trim();

const onSubmit = handleSubmit(async (data) => {
  const profileRequest: ProfileRequest = {
    ...data,
    email: isBlank(data.email) ? null : data.email,
    socialLinks: (data.socialLinks ?? [])
      .filter((link) => !isBlank(link.url))
      .map((link, index) => ({ ...link, label: link.label || null, order: index + 1 })),
    // * Locale yang semua field-nya kosong gak dikirim, biar backend fallback ke 'en'
    translations: data.translations.filter(
      (translation) =>
        translation.locale === LanguageCode.en ||
        translationFields.some(({ key }) => !isBlank(translation[key])),
    ),
  };

  try {
    await updateMutation.mutateAsync({
      profileRequest,
      avatarFile: avatarFile.value,
      cvFile: cvFile.value,
      galleryFiles: galleryFiles.value.length ? galleryFiles.value : undefined,
    });
    toast.success(t("toast.updated"));
    setAvatarFile([]);
    cvFile.value = undefined;
    galleryPreviews.value.forEach((url) => URL.revokeObjectURL(url));
    galleryFiles.value = [];
    galleryPreviews.value = [];
    await loadProfile();
  } catch {
    // * Pesan error ditampilkan lewat errorMessage (AppAlert) di bawah form
  }
});
</script>

<template>
  <div v-motion="fadeUp()">
    <div class="mb-6">
      <h2 class="text-2xl font-bold text-content">{{ t("title") }}</h2>
      <p class="mt-1 text-sm text-content/60">{{ t("subtitle") }}</p>
    </div>

    <AppSkeleton v-if="isLoading" variant="tile" :count="3" />

    <AppError v-else-if="loadError" :title="t('loadErrorTitle')" :message="loadError.message" />

    <form v-else class="space-y-6" novalidate @submit="onSubmit">
      <section class="p-5 space-y-5 border rounded-card border-border bg-surface">
        <div class="grid gap-5 sm:grid-cols-2">
          <AppInput
            v-model="values.displayName"
            :label="t('displayNameLabel')"
            required
            :error="errors.displayName"
          />
          <AppInput
            :model-value="values.email ?? ''"
            type="email"
            :label="t('emailLabel')"
            :error="errors.email"
            @update:model-value="values.email = String($event)"
          />
        </div>
      </section>

      <section class="p-5 space-y-5 border rounded-card border-border bg-surface">
        <h3 class="font-semibold text-content">{{ t("translations.title") }}</h3>
        <div class="grid gap-6 md:grid-cols-2">
          <div v-for="locale in locales" :key="locale" class="space-y-4">
            <p class="text-xs font-semibold tracking-wide uppercase text-content/50">
              {{ t(`translations.${locale}`) }}
            </p>
            <template v-for="field in translationFields" :key="field.key">
              <AppRichTextEditor
                v-if="field.kind === 'rich'"
                :model-value="translationFor(locale)[field.key] ?? ''"
                :label="t(`fields.${field.key}`)"
                @update:model-value="translationFor(locale)[field.key] = $event"
              />
              <AppTextarea
                v-else-if="field.kind === 'textarea'"
                :model-value="translationFor(locale)[field.key] ?? ''"
                :label="t(`fields.${field.key}`)"
                :rows="3"
                @update:model-value="translationFor(locale)[field.key] = $event"
              />
              <AppInput
                v-else
                :model-value="translationFor(locale)[field.key] ?? ''"
                :label="t(`fields.${field.key}`)"
                @update:model-value="translationFor(locale)[field.key] = String($event)"
              />
            </template>
          </div>
        </div>
        <p v-if="errors.translations" class="text-xs text-danger">{{ errors.translations }}</p>
      </section>

      <section class="p-5 space-y-4 border rounded-card border-border bg-surface">
        <div class="flex items-center justify-between">
          <h3 class="font-semibold text-content">{{ t("socials.title") }}</h3>
          <AppButton type="button" variant="secondary" size="sm" @click="addSocialLink">
            <IconPlus class="mr-1 size-4" />
            {{ t("socials.add") }}
          </AppButton>
        </div>
        <p class="text-xs text-content/50">{{ t("socials.hint") }}</p>
        <p v-if="!values.socialLinks?.length" class="text-sm text-content/50">
          {{ t("socials.empty") }}
        </p>
        <div
          v-for="(link, index) in values.socialLinks ?? []"
          :key="index"
          class="flex flex-wrap items-start gap-3"
        >
          <AppSelect v-model="link.platform" :options="platformOptions" class="w-40 shrink-0" />
          <AppInput
            v-model="link.url"
            :placeholder="t('socials.urlPlaceholder')"
            class="flex-1 min-w-48"
          />
          <AppInput
            :model-value="link.label ?? ''"
            :placeholder="t('socials.labelPlaceholder')"
            class="w-40"
            @update:model-value="link.label = String($event)"
          />
          <button
            type="button"
            class="p-2.5 mt-0.5 rounded-lg text-content/50 hover:bg-danger/10 hover:text-danger"
            :aria-label="t('socials.remove')"
            @click="values.socialLinks?.splice(index, 1)"
          >
            <IconTrash2 class="size-4" />
          </button>
        </div>
        <p v-if="errors.socialLinks" class="text-xs text-danger">{{ errors.socialLinks }}</p>
      </section>

      <section class="p-5 space-y-6 border rounded-card border-border bg-surface">
        <h3 class="font-semibold text-content">{{ t("media.title") }}</h3>

        <div>
          <p class="block mb-1.5 text-sm font-medium text-content/80">{{ t("avatar.label") }}</p>
          <div class="flex items-center gap-3">
            <AppFilePicker
              accept="image/*"
              :label="t('avatar.choose')"
              :hint="t('avatar.hint')"
              @select="setAvatarFile"
            >
              <img
                v-if="avatarPreview || values.avatarUrl"
                :src="avatarPreview ?? values.avatarUrl ?? undefined"
                :alt="t('avatar.label')"
                class="object-cover border rounded-full size-16 border-border bg-background"
              />
              <div
                v-else
                class="flex items-center justify-center border border-dashed rounded-full size-16 border-border text-content/30"
              >
                <IconImage class="size-6" />
              </div>
            </AppFilePicker>
            <AppButton
              v-if="avatarPreview || values.avatarUrl"
              type="button"
              variant="secondary"
              size="sm"
              @click="removeAvatar"
            >
              {{ t("remove") }}
            </AppButton>
          </div>
        </div>

        <div>
          <p class="block mb-1.5 text-sm font-medium text-content/80">{{ t("cv.label") }}</p>
          <div class="flex flex-wrap items-center gap-3">
            <AppFilePicker
              accept="application/pdf,.pdf"
              :label="t('cv.choose')"
              :hint="t('cv.hint')"
              @select="(files) => (cvFile = files[0])"
            >
              <div
                class="flex items-center justify-center border border-dashed size-16 rounded-xl border-border text-content/30"
              >
                <IconFileText class="size-6" />
              </div>
            </AppFilePicker>
            <span v-if="cvFile" class="text-sm text-content/70">{{ cvFile.name }}</span>
            <a
              v-else-if="values.cvUrl"
              :href="values.cvUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="text-sm underline text-primary"
            >
              {{ t("cv.current") }}
            </a>
            <AppButton
              v-if="cvFile || values.cvUrl"
              type="button"
              variant="secondary"
              size="sm"
              @click="removeCv"
            >
              {{ t("remove") }}
            </AppButton>
          </div>
        </div>

        <div>
          <p class="block mb-2 text-sm font-medium text-content/80">{{ t("gallery.label") }}</p>
          <div
            v-if="values.galleryImages?.length || galleryPreviews.length"
            class="flex flex-wrap gap-3 mb-3"
          >
            <div v-for="url in values.galleryImages ?? []" :key="url" class="relative">
              <img
                :src="url"
                :alt="t('gallery.label')"
                class="object-cover border rounded-lg size-20 border-border bg-background"
              />
              <button
                type="button"
                class="absolute flex items-center justify-center text-white rounded-full shadow-sm -top-1.5 -right-1.5 bg-danger size-5"
                :aria-label="t('remove')"
                @click="
                  values.galleryImages = (values.galleryImages ?? []).filter((u) => u !== url)
                "
              >
                <IconX class="size-3" />
              </button>
            </div>
            <div v-for="(url, index) in galleryPreviews" :key="url" class="relative">
              <img
                :src="url"
                :alt="t('gallery.label')"
                class="object-cover border rounded-lg size-20 border-border bg-background"
              />
              <button
                type="button"
                class="absolute flex items-center justify-center text-white rounded-full shadow-sm -top-1.5 -right-1.5 bg-danger size-5"
                :aria-label="t('remove')"
                @click="removeGalleryFile(index)"
              >
                <IconX class="size-3" />
              </button>
            </div>
          </div>
          <AppFilePicker
            accept="image/*"
            multiple
            :label="t('gallery.add')"
            @select="addGalleryFiles"
          />
        </div>
      </section>

      <AppAlert v-if="errorMessage" variant="danger">{{ errorMessage }}</AppAlert>

      <div class="flex justify-end">
        <AppButton type="submit" :disabled="updateMutation.isPending.value">
          <IconLoader v-if="updateMutation.isPending.value" class="mr-2 size-4 animate-spin" />
          {{ updateMutation.isPending.value ? t("saving") : t("save") }}
        </AppButton>
      </div>
    </form>
  </div>
</template>
