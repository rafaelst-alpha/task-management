import { mkdirSync, writeFileSync, copyFileSync } from "fs";
import { join } from "path";

const outDir = join(import.meta.dir, "dist/client");
mkdirSync(outDir, { recursive: true });

// Build the React app
const result = await Bun.build({
  entrypoints: [join(import.meta.dir, "src/client/index.tsx")],
  outdir: outDir,
  target: "browser",
  format: "esm",
  splitting: false,
  minify: true,
  naming: "[name].[hash].[ext]",
});

if (!result.success) {
  console.error("Build failed:");
  for (const log of result.logs) {
    console.error(log);
  }
  process.exit(1);
}

// Get the output JS filename
const jsFile = result.outputs.find(o => o.path.endsWith(".js"));
const jsFileName = jsFile ? jsFile.path.split("/").pop() : "index.js";

// Build CSS with Tailwind
const cssProcess = Bun.spawnSync({
  cmd: ["bunx", "@tailwindcss/cli", "-i", "./src/client/styles.css", "-o", `./dist/client/styles.css`, "--minify"],
  cwd: import.meta.dir,
  stdout: "inherit",
  stderr: "inherit",
});

if (cssProcess.exitCode !== 0) {
  console.error("CSS build failed");
  process.exit(1);
}

// Generate HTML
const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Task Manager</title>
  <link rel="stylesheet" href="/assets/styles.css" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
  <script defer src="https://analytics-chp27.grupomultilaser.tech/script.js" data-website-id="6a7730bc-d848-4eba-993d-d98e31ac2127"></script>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/assets/${jsFileName}"></script>
</body>
</html>`;

writeFileSync(join(outDir, "index.html"), html);

console.log("✅ Build concluído com sucesso!");
console.log(`   JS: ${jsFileName}`);
console.log(`   CSS: styles.css`);
console.log(`   HTML: index.html`);
