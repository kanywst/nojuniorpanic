import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const script = fs.readFileSync(path.join(root, "src", "script.js"), "utf8");

// A minimal fake DOM: just enough of the elements script.js touches.
function el(attrs = {}) {
	const listeners = {};
	return {
		hidden: false,
		checked: false,
		textContent: attrs.text ?? "",
		style: {},
		attrs,
		classList: { set: new Set(), add(c) { this.set.add(c); }, remove(c) { this.set.delete(c); }, toggle(c, on) { on ? this.set.add(c) : this.set.delete(c); } },
		getAttribute(name) { return this.attrs[name] ?? null; },
		setAttribute(name, value) { this.attrs[name] = value; },
		addEventListener(type, fn) { listeners[type] = fn; },
		fire(type, event) { listeners[type](event); },
		closest() { return this; },
	};
}

function setup({ saved = {}, chips = 3, boxes = 4, mins = [0, 1, 3], lines = 3 } = {}) {
	const store = { ...saved };
	const chipEls = Array.from({ length: chips }, (_, i) => el({ "data-i": String(i) }));
	const verdicts = Object.fromEntries(chipEls.map((_, i) => [`verdict-${i}`, el()]));
	const boxEls = Array.from({ length: boxes }, (_, i) => el({ "data-i": String(i) }));
	const msgEls = mins.map((m) => el({ "data-min": String(m) }));
	const lineEls = Array.from({ length: lines }, (_, i) => el({ text: `line ${i}` }));
	const chipsBox = el();
	chipsBox.querySelectorAll = () => chipEls;
	const checksBox = el();
	checksBox.querySelectorAll = () => boxEls;
	const byId = {
		chips: chipsBox,
		checks: checksBox,
		"verdict-empty": el(),
		score: el(),
		fill: el(),
		"next-line": el(),
		"copy-line": el({ "data-copied": "Copied!", "data-failed": "Nope", text: "Copy" }),
		...verdicts,
	};
	const copied = [];
	vm.runInNewContext(script, {
		document: {
			getElementById: (id) => byId[id] ?? null,
			querySelectorAll: (sel) => (sel === ".score-msgs li" ? msgEls : sel === "#lines li" ? lineEls : []),
		},
		window: {
			localStorage: {
				getItem: (k) => store[k] ?? null,
				setItem: (k, v) => { store[k] = v; },
			},
		},
		navigator: { clipboard: { writeText: async (t) => { copied.push(t); } } },
		Math,
		JSON,
		Array,
		Number,
		String,
		setTimeout,
		clearTimeout,
	});
	return { store, chipEls, verdicts, byId, boxEls, msgEls, lineEls, copied };
}

test("picking a worry reveals its verdict and hides the empty state", () => {
	const { chipEls, byId, store } = setup();
	byId.chips.fire("click", { target: chipEls[1] });
	assert.equal(byId["verdict-1"].hidden, false);
	assert.equal(byId["verdict-0"].hidden, true);
	assert.equal(byId["verdict-empty"].hidden, true);
	assert.equal(chipEls[1].getAttribute("aria-pressed"), "true");
	assert.equal(store["sowhat-picked"], "[1]");
	byId.chips.fire("click", { target: chipEls[1] });
	assert.equal(byId["verdict-1"].hidden, true);
	assert.equal(byId["verdict-empty"].hidden, false);
});

test("saved picks are restored, and out-of-range ones are dropped", () => {
	const { byId } = setup({ saved: { "sowhat-picked": "[2, 9]" } });
	assert.equal(byId["verdict-2"].hidden, false);
	assert.equal(byId["verdict-empty"].hidden, true);
});

test("broken saved data falls back to nothing picked", () => {
	const { byId } = setup({ saved: { "sowhat-picked": "{not json" } });
	assert.equal(byId["verdict-empty"].hidden, false);
});

test("the score shows the highest message whose threshold is reached", () => {
	const { byId, boxEls, msgEls } = setup();
	const visible = () => msgEls.findIndex((m) => !m.hidden);
	assert.equal(byId.score.textContent, "0");
	assert.equal(visible(), 0);
	for (const i of [0, 2, 3]) {
		boxEls[i].checked = true;
		byId.checks.fire("change", { target: boxEls[i] });
	}
	assert.equal(byId.score.textContent, "3");
	assert.equal(byId.fill.style.width, "75%");
	assert.equal(visible(), 2);
	boxEls[2].checked = false;
	byId.checks.fire("change", { target: boxEls[2] });
	assert.equal(byId.score.textContent, "2");
	assert.equal(visible(), 1);
});

test("exactly one line is visible, and 'another' always changes it", () => {
	const { byId, lineEls } = setup({ lines: 4 });
	const current = () => lineEls.findIndex((l) => !l.hidden);
	assert.equal(lineEls.filter((l) => !l.hidden).length, 1);
	for (let i = 0; i < 20; i++) {
		const before = current();
		byId["next-line"].fire("click");
		assert.notEqual(current(), before);
		assert.equal(lineEls.filter((l) => !l.hidden).length, 1);
	}
});

test("copy puts the visible line on the clipboard", async () => {
	const { byId, lineEls, copied } = setup();
	byId["copy-line"].fire("click");
	await new Promise((r) => setImmediate(r));
	assert.deepEqual(copied, [lineEls.find((l) => !l.hidden).textContent]);
	assert.equal(byId["copy-line"].textContent, "Copied!");
});
