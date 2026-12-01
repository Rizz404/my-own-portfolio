<script setup lang="ts">
import { computed, type Component } from "vue";
import IconGithub from "~icons/lucide/github";
import IconLinkedin from "~icons/lucide/linkedin";
import IconWhatsapp from "~icons/simple-icons/whatsapp";
import IconInstagram from "~icons/lucide/instagram";
import IconX from "~icons/simple-icons/x";
import IconMail from "~icons/lucide/mail";
import IconGlobe from "~icons/lucide/globe";
import IconLink from "~icons/lucide/link";
import { useProfileQuery } from "@/composables/queries/useProfile";
import { SocialPlatform } from "@/types/profile";

// * Link sosial diatur dari admin (profile.socialLinks), ikonnya dipetakan dari platform
const platformIcons: Record<SocialPlatform, Component> = {
  [SocialPlatform.GITHUB]: IconGithub,
  [SocialPlatform.LINKEDIN]: IconLinkedin,
  [SocialPlatform.WHATSAPP]: IconWhatsapp,
  [SocialPlatform.INSTAGRAM]: IconInstagram,
  [SocialPlatform.X]: IconX,
  [SocialPlatform.EMAIL]: IconMail,
  [SocialPlatform.WEBSITE]: IconGlobe,
  [SocialPlatform.OTHER]: IconLink,
};

const { data: profile } = useProfileQuery();

const socials = computed(() =>
  [...(profile.value?.socialLinks ?? [])]
    .sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity))
    .map((link) => ({
      name: link.label || link.platform.charAt(0) + link.platform.slice(1).toLowerCase(),
      url: link.url,
      icon: platformIcons[link.platform] ?? IconLink,
    })),
);
</script>

<template>
  <div v-if="socials.length" class="flex flex-wrap items-center gap-6 mt-8">
    <a
      v-for="social in socials"
      :key="social.url"
      :href="social.url"
      target="_blank"
      rel="noopener noreferrer"
      class="flex items-center gap-2 transition-colors text-content/60 hover:text-primary group"
    >
      <component :is="social.icon" class="transition-transform size-5 group-hover:-translate-y-1" />
      <span class="text-sm font-medium">{{ social.name }}</span>
    </a>
  </div>
</template>
