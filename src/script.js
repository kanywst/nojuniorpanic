(function () {
	var store = {
		get: function (key, fallback) {
			try {
				var raw = window.localStorage.getItem(key);
				var value = raw ? JSON.parse(raw) : fallback;
				return Array.isArray(value) ? value : fallback;
			} catch (err) {
				return fallback;
			}
		},
		set: function (key, value) {
			try {
				window.localStorage.setItem(key, JSON.stringify(value));
			} catch (err) {}
		},
	};

	function toggle(list, i, on) {
		var out = list.filter(function (x) { return x !== i; });
		if (on) out.push(i);
		return out;
	}

	// Checker: chips reveal pre-rendered verdict cards.
	var chips = document.getElementById("chips");
	if (chips) {
		var buttons = chips.querySelectorAll(".chip");
		var picked = store.get("sowhat-picked", []).filter(function (i) { return i < buttons.length; });
		var empty = document.getElementById("verdict-empty");
		var renderVerdicts = function () {
			buttons.forEach(function (b) {
				var i = Number(b.getAttribute("data-i"));
				var on = picked.indexOf(i) !== -1;
				b.setAttribute("aria-pressed", String(on));
				var card = document.getElementById("verdict-" + i);
				if (card) card.hidden = !on;
			});
			if (empty) empty.hidden = picked.length > 0;
		};
		chips.addEventListener("click", function (event) {
			var b = event.target.closest(".chip");
			if (!b) return;
			var i = Number(b.getAttribute("data-i"));
			picked = toggle(picked, i, picked.indexOf(i) === -1);
			store.set("sowhat-picked", picked);
			renderVerdicts();
		});
		renderVerdicts();
	}

	// Inventory: count checks, show the highest message whose min is reached.
	var checks = document.getElementById("checks");
	if (checks) {
		var boxes = checks.querySelectorAll("input[type=checkbox]");
		var done = store.get("sowhat-done", []).filter(function (i) { return i < boxes.length; });
		var msgs = document.querySelectorAll(".score-msgs li");
		var renderScore = function () {
			var n = done.length;
			document.getElementById("score").textContent = String(n);
			document.getElementById("fill").style.width = (boxes.length ? (n / boxes.length) * 100 : 0) + "%";
			var best = null;
			msgs.forEach(function (li) {
				if (n >= Number(li.getAttribute("data-min"))) best = li;
			});
			msgs.forEach(function (li) { li.hidden = li !== best; });
		};
		boxes.forEach(function (box) {
			box.checked = done.indexOf(Number(box.getAttribute("data-i"))) !== -1;
		});
		checks.addEventListener("change", function (event) {
			var i = Number(event.target.getAttribute("data-i"));
			done = toggle(done, i, event.target.checked);
			store.set("sowhat-done", done);
			renderScore();
		});
		renderScore();
	}

	// One-liners: cycle and copy.
	var lines = document.querySelectorAll("#lines li");
	var current = 0;
	var show = function (i) {
		lines.forEach(function (li, j) { li.hidden = j !== i; });
		current = i;
	};
	if (lines.length) show(Math.floor(Math.random() * lines.length));
	var next = document.getElementById("next-line");
	if (next) {
		next.addEventListener("click", function () {
			if (lines.length < 2) return;
			var step = 1 + Math.floor(Math.random() * (lines.length - 1));
			show((current + step) % lines.length);
		});
	}
	var copy = document.getElementById("copy-line");
	if (copy) {
		var label = copy.textContent;
		var timer;
		var flash = function (text, ok) {
			clearTimeout(timer);
			copy.textContent = text;
			copy.classList.toggle("copied", ok);
			timer = setTimeout(function () {
				copy.textContent = label;
				copy.classList.remove("copied");
			}, 1800);
		};
		copy.addEventListener("click", function () {
			var text = lines[current] ? lines[current].textContent : "";
			var fallback = function () {
				var helper = document.createElement("textarea");
				helper.value = text;
				helper.style.position = "fixed";
				helper.style.opacity = "0";
				document.body.appendChild(helper);
				helper.select();
				var ok = false;
				try { ok = document.execCommand("copy"); } catch (err) {}
				document.body.removeChild(helper);
				flash(copy.getAttribute(ok ? "data-copied" : "data-failed"), ok);
			};
			if (navigator.clipboard && navigator.clipboard.writeText) {
				navigator.clipboard.writeText(text).then(function () {
					flash(copy.getAttribute("data-copied"), true);
				}, fallback);
			} else {
				fallback();
			}
		});
	}
})();
