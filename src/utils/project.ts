import type { Project } from "@/types/project";

// * Enum yang aslinya singkatan ditulis kapital (api -> API, bukan Api)
const ENUM_ACRONYMS = new Set(["api", "npm"]);

export const formatEnumLabel = (value: string | number) => {
  const text = String(value).replace(/_/g, " ").toLowerCase();
  if (ENUM_ACRONYMS.has(text)) return text.toUpperCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
};

export const projectTechNames = (project: Pick<Project, "techStack">) =>
  Object.keys(project.techStack ?? {});

export type StatusTone = "live" | "progress" | "archived";

// * Warna titik status: berjalan (active/maintenance), dikerjakan (development), selebihnya diarsip
export function statusTone(project: Pick<Project, "status">): StatusTone {
  const status = String(project.status).toLowerCase();
  if (status === "active" || status === "maintenance") return "live";
  if (status === "development") return "progress";
  return "archived";
}

export const statusDotClass: Record<StatusTone, string> = {
  live: "bg-success",
  progress: "bg-warning",
  archived: "bg-content/40",
};

/** Urutan pinned: yang paling lama di-pin tampil duluan (backend ngirim pinnedAt desc). */
export const sortPinned = <T extends Pick<Project, "pinnedAt">>(projects: T[]) =>
  [...projects].sort((a, b) => Date.parse(a.pinnedAt ?? "") - Date.parse(b.pinnedAt ?? ""));
