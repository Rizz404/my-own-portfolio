<script setup lang="ts">
import { computed, type Component } from "vue";
import IconGithub from "~icons/lucide/github";
import IconGlobe from "~icons/lucide/globe";
import IconCode from "~icons/lucide/code";
import IconBookOpen from "~icons/lucide/book-open";
import IconFileCode from "~icons/lucide/file-code";
import IconVideo from "~icons/lucide/video";
import IconMonitorPlay from "~icons/lucide/monitor-play";
import IconLink from "~icons/lucide/link";
import IconGitlab from "~icons/simple-icons/gitlab";
import IconBitbucket from "~icons/simple-icons/bitbucket";
import IconGooglePlay from "~icons/simple-icons/googleplay";
import IconAppStore from "~icons/simple-icons/appstore";
import IconNpm from "~icons/simple-icons/npm";
import IconDocker from "~icons/simple-icons/docker";
import IconFigma from "~icons/simple-icons/figma";
import { LinkType, type Project } from "@/types/project";
import { useT } from "@/composables/useT";

// * Link cepat (demo/kode/store) di kartu & baris katalog: recruiter bisa buka bukti aslinya
// tanpa masuk halaman detail. Ditaruh di atas stretched link kartu (relative z-10).
const props = withDefaults(
  defineProps<{ project: Pick<Project, "name" | "projectLinks">; max?: number }>(),
  { max: 3 },
);

const t = useT("components.user.ProjectQuickLinks");

// * Urutan prioritas: yang paling meyakinkan (jalan langsung) dulu, lalu kode, lalu store/paket
const PRIORITY: LinkType[] = [
  LinkType.demo,
  LinkType.website,
  LinkType.github,
  LinkType.gitlab,
  LinkType.bitbucket,
  LinkType.source_code,
  LinkType.playstore,
  LinkType.appstore,
  LinkType.npm,
  LinkType.dockerhub,
  LinkType.documentation,
  LinkType.api_docs,
  LinkType.figma,
  LinkType.video,
  LinkType.staging,
  LinkType.other,
];

const ICONS: Record<LinkType, Component> = {
  [LinkType.demo]: IconMonitorPlay,
  [LinkType.website]: IconGlobe,
  [LinkType.github]: IconGithub,
  [LinkType.gitlab]: IconGitlab,
  [LinkType.bitbucket]: IconBitbucket,
  [LinkType.source_code]: IconCode,
  [LinkType.playstore]: IconGooglePlay,
  [LinkType.appstore]: IconAppStore,
  [LinkType.npm]: IconNpm,
  [LinkType.dockerhub]: IconDocker,
  [LinkType.documentation]: IconBookOpen,
  [LinkType.api_docs]: IconFileCode,
  [LinkType.figma]: IconFigma,
  [LinkType.video]: IconVideo,
  [LinkType.staging]: IconGlobe,
  [LinkType.other]: IconLink,
};

const links = computed(() => {
  const available = props.project.projectLinks ?? ({} as Record<string, string>);
  return PRIORITY.filter((type) => available[type])
    .slice(0, props.max)
    .map((type) => ({ type, url: available[type]!, icon: ICONS[type] }));
});
</script>

<template>
  <ul v-if="links.length" class="relative z-10 flex items-center gap-1">
    <li v-for="link in links" :key="link.type">
      <a
        :href="link.url"
        target="_blank"
        rel="noopener noreferrer"
        :aria-label="t('open', { link: t(`types.${link.type}`), name: project.name })"
        :title="t(`types.${link.type}`)"
        class="flex items-center justify-center transition-colors rounded-lg size-8 text-content/70 hover:text-primary hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-primary"
      >
        <component :is="link.icon" class="size-4" aria-hidden="true" />
      </a>
    </li>
  </ul>
</template>
