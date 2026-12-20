import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { pages } from "./src/data.ts";

const html = readFileSync("dist/index.html", "utf8").replace(
  'content="/elan-studio/1.webp"',
  'content="https://amatarashi.github.io/elan-studio/1.webp"',
);
writeFileSync("dist/index.html", html);
for (const path of [...pages.slice(1).map(([url]) => url), "/booking"]) {
  mkdirSync("dist" + path, { recursive: true });
  writeFileSync("dist" + path + "/index.html", html);
}

