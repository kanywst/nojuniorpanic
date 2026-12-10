import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { load } from "js-yaml";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(root, "src", "_data", "translations");
const exists = (rel) => fs.existsSync(path.join(root, "src", rel));

test("every image the page references exists", () => {
	const template = fs.readFileSync(path.join(root, "src", "index.njk"), "utf8");
	for (const m of template.matchAll(/(?:src|href)="\/(img\/[^"{]+)"/g)) assert.ok(exists(m[1]), m[1]);
	for (const name of ["no_junior_panic", "junior_panic"]) assert.ok(exists(`img/emoji/${name}.png`), name);
	for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".yaml"))) {
		const t = load(fs.readFileSync(path.join(dir, file), "utf8"));
		for (const p of Object.values(t.example.people)) assert.ok(exists(`img/${p.avatar}.jpg`), `${file}: ${p.avatar}`);
		for (const m of [...t.example.dont, ...t.example.do]) {
			for (const r of m.reactions ?? []) {
				if (r.emoji.startsWith(":")) assert.ok(exists(`img/emoji/${r.emoji.replaceAll(":", "")}.png`), r.emoji);
			}
		}
	}
});
