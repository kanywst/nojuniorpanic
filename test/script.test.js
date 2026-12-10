import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const script = fs.readFileSync(path.join(root, "src", "script.js"), "utf8");

const focused = { el: null };

function el(attrs = {}) {
	const listeners = {};
	return {
		hidden: false,
		textContent: attrs.text ?? "",
		attrs,
		tagName: attrs.tag ?? "DIV",
		classList: { set: new Set(), add(c) { this.set.add(c); }, remove(c) { this.set.delete(c); } },
		getAttribute(name) { return this.attrs[name] ?? null; },
		addEventListener(type, fn) { listeners[type] = fn; },
		fire(type, event) { listeners[type](event); },
		scrollIntoView() {},
		focus() { focused.el = this; },
	};
}

function setup({ hash = "" } = {}) {
	const label = el({ text: "Copy link" });
	const share = el({ "data-url": "https://example.test/", "data-copied-label": "Copied!" });
	share.querySelector = () => label;
	const panel = el({ "data-console": "psst" });
	panel.hidden = true;
	const close = el();
	const heading = el();
	const status = el();
	const body = el({ tag: "BODY" });
	focused.el = body;
	const docListeners = {};
	const winListeners = {};
	const logs = [];
	const copied = [];
	const location = { hash, pathname: "/", search: "" };
	const hist = { replaceState: (_s, _t, url) => { location.hash = url.includes("#") ? url.slice(url.indexOf("#")) : ""; } };
	vm.runInNewContext(script, {
		document: {
			getElementById: (id) => ({ "share-button": share, junior: panel, "junior-close": close, "h-junior": heading, "share-status": status })[id] ?? null,
			get activeElement() { return focused.el; },
			body,
			contains: () => true,
			addEventListener: (type, fn) => { docListeners[type] = fn; },
		},
		window: { location, addEventListener: (type, fn) => { winListeners[type] = fn; }, console: { log: (m) => logs.push(m) }, history: hist },
		history: { replaceState: (_s, _t, url) => { location.hash = url.includes("#") ? url.slice(url.indexOf("#")) : ""; } },
		console: { log: (m) => logs.push(m) },
		navigator: { clipboard: { writeText: async (t) => { copied.push(t); } } },
		setTimeout,
		clearTimeout,
	});
	const type = (word, target = el({ tag: "BODY" }), mods = {}) => {
		for (const key of word) docListeners.keydown({ key, target, ...mods });
	};
	return { label, share, panel, close, heading, status, logs, copied, type, location, winListeners };
}

test("copy link puts the page URL on the clipboard and announces it", async () => {
	const { share, label, copied, status } = setup();
	share.fire("click");
	await new Promise((r) => setTimeout(r, 80));
	assert.deepEqual(copied, ["https://example.test/"]);
	assert.equal(label.textContent, "Copied!");
	assert.equal(status.textContent, "Copied!");
});

test("the junior view is hidden by default and hinted in the console", () => {
	const { panel, logs } = setup();
	assert.equal(panel.hidden, true);
	assert.ok(logs.some((m) => m.includes("psst")));
});

test("typing junior opens the hidden view", () => {
	const { panel, type } = setup();
	type("jun");
	assert.equal(panel.hidden, true);
	type("ior");
	assert.equal(panel.hidden, false);
});

test("typing inside a text field does not open it", () => {
	for (const target of [el({ tag: "INPUT" }), el({ tag: "TEXTAREA" }), Object.assign(el(), { isContentEditable: true })]) {
		const { panel, type } = setup();
		type("junior", target);
		assert.equal(panel.hidden, true);
	}
});

test("#junior in the URL opens it, and close clears the hash", () => {
	const { panel, close, location } = setup({ hash: "#junior" });
	assert.equal(panel.hidden, false);
	close.fire("click");
	assert.equal(panel.hidden, true);
	assert.equal(location.hash, "");
});

test("modifier keys don't count toward typing junior", () => {
	for (const mod of ["ctrlKey", "metaKey", "altKey"]) {
		const { panel, type } = setup();
		type("junior", undefined, { [mod]: true });
		assert.equal(panel.hidden, true);
	}
});

test("opening moves focus to the panel heading, closing returns it", () => {
	const { panel, close, heading, share, type } = setup();
	const trigger = el({ tag: "A" });
	focused.el = trigger;
	type("junior");
	assert.equal(panel.hidden, false);
	assert.equal(focused.el, heading);
	close.fire("click");
	assert.equal(focused.el, trigger);
	assert.notEqual(focused.el, share);
});

test("navigating away from #junior closes the panel", () => {
	const { panel, location, winListeners } = setup({ hash: "#junior" });
	assert.equal(panel.hidden, false);
	location.hash = "";
	winListeners.hashchange();
	assert.equal(panel.hidden, true);
});

test("closing from a page with nothing focused falls back to the share button", () => {
	const { close, share, type } = setup();
	type("junior");
	close.fire("click");
	assert.equal(focused.el, share);
});
