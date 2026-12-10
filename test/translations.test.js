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
		assert.ok(validate(load(code)), JSON.stringify(validate.errors, null, 2));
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

test("locales tell the same story: same chat turns, reasons and list lengths", () => {
	const en = load("en");
	for (const code of locales) {
		const t = load(code);
		for (const side of ["dont", "do"]) {
			assert.deepEqual(t.example[side].map((m) => m.who), en.example[side].map((m) => m.who), `${code}: ${side} chat`);
		}
		assert.equal(t.reasons.length, en.reasons.length, `${code}: reasons`);
		assert.equal(t.avoidList.length, en.avoidList.length, `${code}: avoidList`);
		assert.equal(t.insteadList.length, en.insteadList.length, `${code}: insteadList`);
		assert.equal(t.juniorView.lines.length, en.juniorView.lines.length, `${code}: junior lines`);
	}
});

test("no placeholder copy ships", () => {
	for (const code of locales) {
		assert.ok(!/\bTBD\b/.test(JSON.stringify(load(code))), `${code} still has TBD`);
	}
});
