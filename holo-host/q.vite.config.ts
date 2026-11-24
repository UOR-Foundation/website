// Builds holo-host/q-corner.tsx with the site's own Vite settings (aliases, asset plugins, React), into
// dist/holospace-q/. The site's page plugin is left out: the site build has already written those files.
import { defineConfig, mergeConfig, type PluginOption } from "vite";
import site from "../vite.config";

export default defineConfig((env) => {
  const base = typeof site === "function" ? site(env) : site;
  const plugins = (base.plugins as PluginOption[]).flat().filter((plugin) => !(plugin && typeof plugin === "object" && "name" in plugin && plugin.name === "agent-docs"));
  return mergeConfig({ ...base, plugins }, {
    base: "/holospace-q/",
    publicDir: false,
    build: {
      outDir: "dist/holospace-q",
      emptyOutDir: true,
      rollupOptions: { input: "holo-host/q-corner.tsx", output: { entryFileNames: "q-corner-[hash].js" } },
    },
  });
});
