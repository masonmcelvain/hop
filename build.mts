/**
 * Builds the extension into dist/<target> and dist/<target>.zip.
 *
 *    node build.mts                  Production builds for every target
 *    node build.mts chrome           Production build for one target
 *    node build.mts firefox --watch  Development build, rebuilt on change
 */
import { execFileSync } from "node:child_process";
import { cpSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import * as esbuild from "esbuild";

const TARGETS = ["chrome", "firefox"] as const;
type Target = (typeof TARGETS)[number];

/** Manifest keys that differ between browsers, added to src/manifest.json. */
const MANIFEST_OVERRIDES: Record<Target, object> = {
   chrome: {
      action: {
         default_icon: {
            "16": "/icons/hop16.png",
            "32": "/icons/hop32.png",
            "48": "/icons/hop48.png",
            "128": "/icons/hop128.png",
         },
      },
      icons: {
         "16": "/icons/hop16.png",
         "32": "/icons/hop32.png",
         "48": "/icons/hop48.png",
         "128": "/icons/hop128.png",
      },
   },
   firefox: {
      action: { default_icon: "icon.svg" },
      icons: { "48": "icon.svg", "96": "icon.svg" },
      browser_specific_settings: {
         gecko: {
            id: "hop@masonmcelvain.com",
            strict_min_version: "109.0",
         },
      },
   },
};

const args = process.argv.slice(2);
const isWatch = args.includes("--watch");
const requested = args.filter((arg) => !arg.startsWith("--"));
for (const target of requested) {
   if (!TARGETS.includes(target as Target)) {
      throw new Error(
         `Unknown target "${target}", expected one of ${TARGETS.join(", ")}`,
      );
   }
}
const targets = requested.length ? (requested as Target[]) : [...TARGETS];

function writeManifest(target: Target, outdir: string) {
   const base = JSON.parse(readFileSync("src/manifest.json", "utf8"));
   const { version } = JSON.parse(readFileSync("package.json", "utf8"));
   const overrides = MANIFEST_OVERRIDES[target] as Record<string, unknown>;
   const manifest: Record<string, unknown> = { ...base, version };
   for (const [key, value] of Object.entries(overrides)) {
      const current = manifest[key];
      manifest[key] =
         typeof current === "object" && typeof value === "object"
            ? { ...current, ...value }
            : value;
   }
   writeFileSync(`${outdir}/manifest.json`, JSON.stringify(manifest, null, 3));
}

/** Copies static files and zips the build after every successful build. */
const packagePlugin = (target: Target, outdir: string): esbuild.Plugin => ({
   name: "package",
   setup(build) {
      build.onEnd((result) => {
         if (result.errors.length) return;
         cpSync("src/popup/index.html", `${outdir}/index.html`);
         cpSync(`src/public/${target}`, outdir, { recursive: true });
         writeManifest(target, outdir);
         rmSync(`dist/${target}.zip`, { force: true });
         execFileSync("zip", ["-qr", `../${target}.zip`, "."], { cwd: outdir });
         console.log(`Built ${outdir} and dist/${target}.zip`);
      });
   },
});

async function build(target: Target) {
   const outdir = `dist/${target}`;
   rmSync(outdir, { recursive: true, force: true });
   const options: esbuild.BuildOptions = {
      entryPoints: ["src/popup/popup.tsx", "src/popup/theme.ts"],
      bundle: true,
      format: "iife",
      target: ["chrome88", "firefox109"],
      outdir,
      minify: !isWatch,
      sourcemap: isWatch,
      plugins: [packagePlugin(target, outdir)],
      logLevel: "warning",
   };
   if (isWatch) {
      const context = await esbuild.context(options);
      await context.watch();
      console.log(`Watching for changes to the ${target} build...`);
   } else {
      await esbuild.build(options);
   }
}

await Promise.all(targets.map(build));
