// Monta dist-site/ só com o que o navegador precisa. Nada de docs, src, dados ou páginas de manutenção.
import { cpSync, mkdirSync, rmSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

const FILES = [
  "index.html", "app.js", "styles.css", "sw.js", "manifest.json",
  "icon.svg", "icon-192.png", "icon-512.png", "icon-maskable-512.png",
  "mario-world.html", "three.module.min.js", "robots.txt", "whisper.js",
];
rmSync("dist-site", { recursive: true, force: true });
mkdirSync("dist-site");
for (const f of FILES) {
  if (!existsSync(f)) throw new Error(`arquivo do site não encontrado: ${f}`);
  cpSync(f, `dist-site/${f}`);
}
// wasm do ONNX Runtime (Whisper no navegador) servido do próprio site, sem CDN
mkdirSync("dist-site/ort");
for (const f of ["ort-wasm-simd-threaded.mjs", "ort-wasm-simd-threaded.wasm"]) cpSync(`node_modules/onnxruntime-web/dist/${f}`, `dist-site/ort/${f}`);
// versão do cache = hash do conteúdo: qualquer mudança no site invalida o cache antigo
const hash = createHash("sha1");
for (const f of FILES.filter((x) => x !== "sw.js").sort()) hash.update(readFileSync(`dist-site/${f}`));
const version = hash.digest("hex").slice(0, 10);
const sw = readFileSync("dist-site/sw.js", "utf8");
if (!/const CACHE_NAME = "[^"]+";/.test(sw)) throw new Error("CACHE_NAME não encontrado em sw.js");
writeFileSync("dist-site/sw.js", sw.replace(/const CACHE_NAME = "[^"]+";/, `const CACHE_NAME = "shougakkou-${version}";`));
console.log(`dist-site/: ${FILES.length} arquivos`);
