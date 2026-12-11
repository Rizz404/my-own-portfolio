import { computed } from "vue";
import { useProfileQuery } from "@/composables/queries/useProfile";

// * File CV di Cloudinary di-upload sebagai `raw` tanpa ekstensi: server ngirim
// `application/octet-stream` + `Content-Disposition: attachment`, jadi link biasa langsung
// ke-download dengan nama jelek & gak bisa "dilihat". File di-fetch lalu dibungkus ulang jadi
// blob PDF. Kalau fetch gagal (CORS/jaringan), fallback ke URL mentah.
// shortcut: bergantung pada CORS Cloudinary; perbaikan asli = simpan CV sebagai .pdf di backend.
const FILE_NAME = "CV-Rizqiansyah-Ramadhan.pdf";

async function fetchPdfUrl(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`CV request failed: ${response.status}`);
  const blob = new Blob([await response.arrayBuffer()], { type: "application/pdf" });
  const blobUrl = URL.createObjectURL(blob);
  setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
  return blobUrl;
}

export function useCvFile() {
  const { data: profile } = useProfileQuery();
  const cvUrl = computed(() => profile.value?.cvUrl ?? null);

  // * Tab dibuka sinkron di dalam handler klik (biar gak diblok popup blocker), baru diisi blob
  const view = async () => {
    const url = cvUrl.value;
    if (!url) return;
    const tab = window.open("", "_blank");
    let target = url;
    try {
      target = await fetchPdfUrl(url);
    } catch {
      // * Fallback: buka URL mentah
    }
    if (tab) tab.location.href = target;
    else window.open(target, "_blank", "noopener");
  };

  const download = async () => {
    const url = cvUrl.value;
    if (!url) return;
    try {
      const link = document.createElement("a");
      link.href = await fetchPdfUrl(url);
      link.download = FILE_NAME;
      document.body.append(link);
      link.click();
      link.remove();
    } catch {
      window.location.href = url;
    }
  };

  return { cvUrl, view, download };
}
