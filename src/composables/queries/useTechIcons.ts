import axios from "axios";
import { useQuery } from "@tanstack/vue-query";

// * Devicon nyediain katalog + CDN buat 500+ logo bahasa/framework/tools/database dalam
const DEVICON_DATA_URL = "https://cdn.jsdelivr.net/gh/devicons/devicon/devicon.json";
const DEVICON_ICON_BASE = "https://cdn.jsdelivr.net/gh/devicons/devicon/icons";
const SIMPLE_ICON_BASE = "https://api.iconify.design/simple-icons";

// * Urutan varian yang lebih disukai pas milih 1 ikon representatif per entry -
const PREFERRED_VARIANTS = ["original", "plain", "line"];

interface DeviconRawEntry {
  name: string;
  altnames: string[];
  versions: { svg: string[] };
}

interface SimpleIconEntry {
  title: string;
  slug: string;
  hex: string;
  aliases?: { aka?: string[]; old?: string[] };
}

export interface TechIconOption {
  slug: string;
  label: string;
  iconUrl: string;
  altnames: string[];
}

function pickVariant(versions: string[]): string | null {
  if (!versions.length) return null;
  const preferred = PREFERRED_VARIANTS.find((variant) => versions.includes(variant));
  return preferred ?? versions[0] ?? null;
}

const normalizeName = (name: string) => name.toLowerCase().replace(/[^a-z0-9+#]/g, "");

// * Logo yang warna brand-nya nyaris putih (mis. Better Auth) gak kelihatan di light mode
const isNearWhite = (hex: string) =>
  [0, 2, 4].every((start) => parseInt(hex.slice(start, start + 2), 16) > 0xd0);

// * Nama resmi buat entry Devicon yang namanya gak cocok persis dengan judul di Simple Icons.
// Sengaja ditulis manual: nyocokin lewat altnames/potongan nama bisa salah produk (mis. Pulsar
// editor vs Apache Pulsar, AngularJS vs Angular).
const DEVICON_LABELS: Record<string, string> = {
  aftereffects: "Adobe After Effects",
  aiassistant: "AI Assistant",
  amazonwebservices: "AWS",
  angularjs: "AngularJS",
  angularmaterial: "Angular Material",
  apacheignite: "Apache Ignite",
  apl: "APL",
  argocd: "Argo CD",
  awk: "AWK",
  azuredatafactory: "Azure Data Factory",
  azuredevops: "Azure DevOps",
  azuresqldatabase: "Azure SQL Database",
  bevyengine: "Bevy",
  browserstack: "BrowserStack",
  cairo: "Cairo Graphics",
  cassandra: "Apache Cassandra",
  chrome: "Google Chrome",
  clojurescript: "ClojureScript",
  cloudrun: "Cloud Run",
  cobol: "COBOL",
  codepen: "CodePen",
  cordova: "Apache Cordova",
  corejs: "core-js",
  cosmosdb: "Azure Cosmos DB",
  couchdb: "Apache CouchDB",
  cplusplus: "C++",
  csharp: "C#",
  css3: "CSS3",
  cypressio: "Cypress",
  d3js: "D3",
  dataspell: "DataSpell",
  datatables: "DataTables",
  denojs: "Deno",
  detaspace: "Deta Space",
  djangorest: "Django REST Framework",
  "dot-net": ".NET",
  dotnetcore: ".NET Core",
  dynamodb: "DynamoDB",
  eclipse: "Eclipse IDE",
  emailjs: "EmailJS",
  embeddedc: "Embedded C",
  ember: "Ember.js",
  entityframeworkcore: "Entity Framework Core",
  envoy: "Envoy Proxy",
  faunadb: "Fauna",
  feathersjs: "FeathersJS",
  filamentphp: "Filament PHP",
  frankenphp: "FrankenPHP",
  fsharp: "F#",
  gcc: "GCC",
  githubcodespaces: "GitHub Codespaces",
  gnuradio: "GNU Radio",
  googleappscript: "Google Apps Script",
  grafanaloki: "Grafana Loki",
  groovy: "Apache Groovy",
  grpc: "gRPC",
  hadoop: "Apache Hadoop",
  handlebars: "Handlebars.js",
  haproxy: "HAProxy",
  hyperv: "Hyper-V",
  ie10: "Internet Explorer 10",
  illustrator: "Adobe Illustrator",
  inertiajs: "Inertia",
  intellij: "IntelliJ IDEA",
  jaegertracing: "Jaeger",
  jiraalign: "Jira Align",
  junit: "JUnit",
  jwt: "JWT",
  k3os: "k3OS",
  karatelabs: "Karate Labs",
  krakenjs: "KrakenJS",
  laraveljetstream: "Laravel Jetstream",
  libgdx: "libGDX",
  linkedin: "LinkedIn",
  love2d: "LÖVE",
  materializecss: "Materialize CSS",
  materialui: "MUI",
  matlab: "MATLAB",
  maven: "Apache Maven",
  microsoftsqlserver: "Microsoft SQL Server",
  mithril: "Mithril.js",
  msbuild: "MSBuild",
  msdos: "MS-DOS",
  nasm: "NASM",
  nats: "NATS.io",
  netbeans: "NetBeans",
  netbox: "NetBox",
  networkx: "NetworkX",
  nhibernate: "NHibernate",
  nodewebkit: "NW.js",
  novelwriter: "novelWriter",
  npss: "NPSS",
  nuxtjs: "Nuxt",
  oauth: "OAuth",
  objectivec: "Objective-C",
  ohmyzsh: "Oh My Zsh",
  openal: "OpenAL",
  openapi: "OpenAPI",
  opencl: "OpenCL",
  phoenix: "Phoenix Framework",
  photonengine: "Photon Engine",
  photoshop: "Adobe Photoshop",
  pixijs: "PixiJS",
  powershell: "PowerShell",
  premierepro: "Adobe Premiere Pro",
  putty: "PuTTY",
  pyscript: "PyScript",
  qtest: "qTest",
  rails: "Ruby on Rails",
  ravendb: "RavenDB",
  reactnative: "React Native",
  reactnavigation: "React Navigation",
  rollup: "rollup.js",
  rspec: "RSpec",
  rstudio: "RStudio",
  rxjs: "RxJS",
  sdl: "SDL",
  shadcn: "shadcn/ui",
  shotgrid: "ShotGrid",
  solidjs: "Solid",
  sonarqube: "SonarQube Server",
  spicedb: "SpiceDB",
  spss: "SPSS",
  sqldeveloper: "SQL Developer",
  ssh: "SSH",
  stenciljs: "Stencil",
  systemverilog: "SystemVerilog",
  tex: "TeX",
  threedsmax: "3ds Max",
  tigerbeetle: "TigerBeetle",
  tinygo: "TinyGo",
  titaniumsdk: "Titanium SDK",
  tomcat: "Apache Tomcat",
  tortoisegit: "TortoiseGit",
  towergit: "Tower",
  travis: "Travis CI",
  unifiedmodelinglanguage: "UML",
  uwsgi: "uWSGI",
  veevalidate: "VeeValidate",
  vertx: "Eclipse Vert.x",
  visualbasic: "Visual Basic",
  visualstudio: "Visual Studio",
  vitejs: "Vite",
  vlang: "V",
  vscode: "VS Code",
  vsphere: "vSphere",
  vuestorefront: "Vue Storefront",
  wasm: "WebAssembly",
  web2py: "web2py",
  windows11: "Windows 11",
  windows8: "Windows 8",
  xd: "Adobe XD",
  youtrack: "YouTrack",
  yugabytedb: "YugabyteDB",
};

// * Simple Icons (3000+ logo) nambal yang gak ada di Devicon. Logo Devicon tetap diutamakan
// karena full color, sedangkan Simple Icons cuma satu warna. Slug = label lowercase, sama
// kayak slug semu buat stack tersimpan di ProjectFormView.
export function buildTechCatalog(
  devicons: DeviconRawEntry[],
  simpleIcons: SimpleIconEntry[],
): TechIconOption[] {
  // * Slug ber-"_" itu varian bernama kembar (mis. hive_blockchain) & gak ada di Iconify
  const icons = simpleIcons.filter((icon) => !icon.slug.includes("_"));
  const titles = new Map(icons.map((icon) => [normalizeName(icon.title), icon.title]));

  const known = new Set<string>();

  const options = devicons.flatMap((entry) => {
    const variant = pickVariant(entry.versions?.svg ?? []);
    if (!variant) return [];

    const label =
      DEVICON_LABELS[entry.name] ??
      titles.get(normalizeName(entry.name)) ??
      entry.name.charAt(0).toUpperCase() + entry.name.slice(1);
    // * Devicon sendiri punya entri ganda (nuxt & nuxtjs, vite & vitejs)
    if (known.has(normalizeName(label))) return [];
    known.add(normalizeName(label));

    return [
      {
        slug: label.toLowerCase(),
        label,
        iconUrl: `${DEVICON_ICON_BASE}/${entry.name}/${entry.name}-${variant}.svg`,
        altnames: [entry.name, ...(entry.altnames ?? [])],
      },
    ];
  });

  for (const icon of icons) {
    const name = normalizeName(icon.title);
    if (known.has(name)) continue;
    known.add(name);
    options.push({
      slug: icon.title.toLowerCase(),
      label: icon.title,
      iconUrl: `${SIMPLE_ICON_BASE}/${icon.slug}.svg?color=%23${isNearWhite(icon.hex) ? "64748B" : icon.hex}`,
      altnames: [icon.slug, ...(icon.aliases?.aka ?? []), ...(icon.aliases?.old ?? [])],
    });
  }
  return options;
}

async function fetchTechIconCatalog(): Promise<TechIconOption[]> {
  // * Sengaja pakai axios polos (bukan axiosClient di @/api/axiosClient) - axiosClient itu
  const [{ data }, { default: simpleIcons }] = await Promise.all([
    axios.get<DeviconRawEntry[]>(DEVICON_DATA_URL),
    import("simple-icons/icons.json"),
  ]);

  return buildTechCatalog(data, simpleIcons);
}

export const techIconKeys = {
  all: ["techIcons"] as const,
  catalog: () => [...techIconKeys.all, "catalog"] as const,
};

// * Katalog devicon statis & jarang berubah - staleTime & gcTime sengaja dibikin panjang
export const useTechIconsQuery = () => {
  return useQuery({
    queryKey: techIconKeys.catalog(),
    queryFn: fetchTechIconCatalog,
    staleTime: 60 * 60 * 1000,
    gcTime: 24 * 60 * 60 * 1000,
  });
};

// * Dipisah dari query-nya sendiri biar gampang dipanggil ulang tiap kali search query atau
export function searchTechIcons(
  catalog: TechIconOption[] | undefined,
  query: string,
  selected: TechIconOption[] = [],
  limit = 8,
): TechIconOption[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized || !catalog) return [];

  // * iconUrl ikut dicek karena stack lama bisa tersimpan dengan nama lama (mis. "Vuejs")
  const excluded = new Set(selected.flatMap((entry) => [entry.slug, entry.iconUrl]));

  // * Katalognya ribuan, jadi yang persis & berawalan sama didahulukan - kalau gak, nama pendek
  // kayak "Go" atau "Hono" ketutup hasil lain yang cuma kebetulan mengandung teksnya.
  const rank = (entry: TechIconOption) => {
    const names = [entry.label, entry.slug, ...entry.altnames].map((name) => name.toLowerCase());
    if (names.includes(normalized)) return 0;
    if (names.some((name) => name.startsWith(normalized))) return 1;
    return names.some((name) => name.includes(normalized)) ? 2 : 3;
  };

  return catalog
    .filter((entry) => !excluded.has(entry.slug) && !excluded.has(entry.iconUrl))
    .map((entry) => ({ entry, rank: rank(entry) }))
    .filter((match) => match.rank < 3)
    .sort((a, b) => a.rank - b.rank)
    .slice(0, limit)
    .map((match) => match.entry);
}
