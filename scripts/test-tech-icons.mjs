import assert from "node:assert/strict";
import { createRequire } from "node:module";
import DOMPurify from "dompurify";
import { createServer } from "vite";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import { createMemoryHistory, createRouter } from "vue-router";
import { createPinia } from "pinia";
import { QueryClient, VueQueryPlugin } from "@tanstack/vue-query";

const icons = createRequire(import.meta.url)("simple-icons/icons.json");
// DOMPurify has no hooks without a DOM; these checks never sanitize HTML.
DOMPurify.addHook ??= () => {};
const server = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
  optimizeDeps: { noDiscovery: true },
});
try {
  const { buildTechCatalog, searchTechIcons } = await server.ssrLoadModule(
    "/src/composables/queries/useTechIcons.ts",
  );
  const names = [
    "vuejs",
    "go",
    "django",
    "mongodb",
    "cplusplus",
    "angularjs",
    "angular",
    "pulsar",
    "vite",
    "vitejs",
  ];
  const catalog = buildTechCatalog(
    names.map((name) => ({ name, altnames: [], versions: { svg: ["original"] } })),
    icons,
  );
  const find = (label) => catalog.filter((entry) => entry.label === label);
  const top = (query, selected) => searchTechIcons(catalog, query, selected)[0]?.label;

  assert.equal(new Set(catalog.map((entry) => entry.slug)).size, catalog.length, "unique slugs");
  for (const label of ["Vue.js", "C++"]) {
    assert.equal(find(label).length, 1, `${label} is listed once`);
    assert.match(find(label)[0].iconUrl, /devicon/, "Devicon wins over Simple Icons");
  }
  for (const label of ["AngularJS", "Angular", "Pulsar", "Apache Pulsar"])
    assert.equal(find(label).length, 1, `${label} stays a separate product`);
  assert.equal(top("vuejs"), "Vue.js", "the old Devicon name still finds it");
  for (const name of ["Zod", "Hono", "Pinia"])
    assert.equal(top(name), name, `${name} is the first result`);
  assert.equal(top("go"), "Go", "exact match ranks first");
  assert.notEqual(top("zod", find("Zod")), "Zod", "selected entries are excluded");
  assert.notEqual(
    top("vuejs", [{ ...find("Vue.js")[0], slug: "vuejs", label: "Vuejs" }]),
    "Vue.js",
    "entries saved under the old name are excluded",
  );
  assert.match(
    find("Better Auth")[0].iconUrl,
    /better-?auth\.svg\?color=%2364748B$/,
    "near-white logos get a visible color",
  );

  // Exercise the manual entry handler in Vue's setup context without a browser.
  const { default: form } = await server.ssrLoadModule("/src/views/admin/ProjectFormView.vue");
  const { i18n } = await server.ssrLoadModule("/src/i18n/index.ts");
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: "/", component: { render: () => null } }],
  });
  // The i18n store sets <html lang> during setup.
  globalThis.document = { documentElement: {} };
  const app = createSSRApp({
    setup() {
      const state = form.setup({}, { expose() {}, emit() {} });
      const add = (name, url) => {
        Object.assign(state.manualTech, { name, url });
        state.addManualTech();
        return state.techStackSelections.value.length;
      };
      assert.equal(add("", "https://example.com/a.svg"), 0, "name is required");
      assert.equal(add("Midtrans", "javascript:alert(1)"), 0, "only https logos");
      assert.equal(add("Midtrans", "http://example.com/a.svg"), 0, "only https logos");
      assert.ok(state.manualTechErrors.url);
      assert.equal(add(" Midtrans ", "https://example.com/a.svg"), 1);
      assert.equal(add("midtrans", "https://example.com/b.svg"), 1, "duplicates are rejected");
      state.syncDynamicFields();
      assert.deepEqual({ ...state.values.techStack }, { Midtrans: "https://example.com/a.svg" });
      return () => h("div");
    },
  });
  // Keep the form from downloading the live catalog.
  const queryClient = new QueryClient({ defaultOptions: { queries: { enabled: false } } });
  app.use(createPinia()).use(router).use(i18n).use(VueQueryPlugin, { queryClient });
  await renderToString(app);
  // The catalog's 24-hour gcTime timer would keep this process alive.
  queryClient.clear();

  console.log(`Tech icon checks passed: ${catalog.length} entries.`);
} finally {
  await server.close();
}
