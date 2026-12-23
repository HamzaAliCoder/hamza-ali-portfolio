// Writes the rendered page into dist/index.html so it can be read without JavaScript.
import { readFileSync, rmSync, writeFileSync } from "node:fs";

const { render } = await import("../dist-ssr/entry-server.js");
const file = new URL("../dist/index.html", import.meta.url);
const slot = '<div id="root"></div>';
const html = readFileSync(file, "utf8");
if (!html.includes(slot)) throw new Error("Root element not found in dist/index.html");
writeFileSync(file, html.replace(slot, () => `<div id="root">${render()}</div>`));
rmSync(new URL("../dist-ssr", import.meta.url), { recursive: true });
