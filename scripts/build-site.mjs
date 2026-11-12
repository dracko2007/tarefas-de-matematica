// Monta dist-site/ só com o que o navegador precisa. Nada de docs, src, dados ou páginas de manutenção.
import { cpSync, mkdirSync, rmSync, existsSync } from "node:fs";

const FILES = [
  "index.html", "app.js", "styles.css", "sw.js", "manifest.json",
  "icon.svg", "icon-192.png", "icon-512.png", "icon-maskable-512.png",
  "mario-world.html", "three.module.min.js", "robots.txt",
];
rmSync("dist-site", { recursive: true, force: true });
mkdirSync("dist-site");
for (const f of FILES) {
  if (!existsSync(f)) throw new Error(`arquivo do site não encontrado: ${f}`);
  cpSync(f, `dist-site/${f}`);
}
console.log(`dist-site/: ${FILES.length} arquivos`);
