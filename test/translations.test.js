import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { load as loadYaml } from "js-yaml";
import Ajv from "ajv";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(root, "src", "_data", "translations");
const schema = JSON.parse(fs.readFileSync(path.join(root, "schema", "translation.schema.json"), "utf8"));
const languages = JSON.parse(fs.readFileSync(path.join(root, "src", "_data", "languages.json"), "utf8"));
const locales = fs.readdirSync(dir).filter((f) => /\.ya?ml$/.test(f)).map((f) => f.replace(/\.ya?ml$/, ""));
const load = (code) => loadYaml(fs.readFileSync(path.join(dir, `${code}.yaml`), "utf8"));
const validate = new Ajv({ allErrors: true }).compile(schema);

for (const code of locales) {
	test(`${code}.yaml matches the schema`, () => {
		const ok = validate(load(code));
		assert.ok(ok, JSON.stringify(validate.errors, null, 2));
	});
}

test("every translation has an entry in languages.json and vice versa", () => {
	assert.deepEqual([...locales].sort(), languages.map((l) => l.code).sort());
});

test("only the default locale (en) has an empty href", () => {
	for (const l of languages) {
		if (l.code === "en") assert.equal(l.href, "");
		else assert.notEqual(l.href, "");
	}
});

test("locales line up item for item, so saved choices mean the same thing in every language", () => {
	const en = load("en");
	for (const code of locales) {
		const t = load(code);
		assert.equal(t.checker.items.length, en.checker.items.length, `${code}: checker items`);
		assert.deepEqual(t.checker.items.map((i) => i.tag), en.checker.items.map((i) => i.tag), `${code}: checker tags`);
		assert.equal(t.inventory.items.length, en.inventory.items.length, `${code}: inventory items`);
		assert.deepEqual(t.inventory.messages.map((m) => m.min), en.inventory.messages.map((m) => m.min), `${code}: score thresholds`);
		assert.equal(t.evidence.items.length, en.evidence.items.length, `${code}: evidence items`);
	}
});

test("score messages start at 0 and climb", () => {
	for (const code of locales) {
		const mins = load(code).inventory.messages.map((m) => m.min);
		assert.equal(mins[0], 0);
		for (let i = 1; i < mins.length; i++) assert.ok(mins[i] > mins[i - 1], `${code}: thresholds must increase`);
		assert.ok(mins.at(-1) <= load(code).inventory.items.length, `${code}: top threshold reachable`);
	}
});
