(function () {
	// Copy link (same behaviour as No Meat Proxy's share button).
	var shareButton = document.getElementById("share-button");
	if (shareButton) {
		var shareLabel = shareButton.querySelector(".share-button-label");
		var defaultLabel = shareLabel.textContent;
		var resetTimer;
		shareButton.addEventListener("click", function () {
			var url = shareButton.getAttribute("data-url");
			function showCopied() {
				clearTimeout(resetTimer);
				shareLabel.textContent = shareButton.getAttribute("data-copied-label");
				var status = document.getElementById("share-status");
				if (status) status.textContent = shareButton.getAttribute("data-copied-label");
				shareButton.classList.add("copied");
				resetTimer = setTimeout(function () {
					shareLabel.textContent = defaultLabel;
					shareButton.classList.remove("copied");
				}, 1800);
			}
			function fallbackCopy() {
				var helper = document.createElement("textarea");
				helper.value = url;
				helper.style.position = "fixed";
				helper.style.opacity = "0";
				document.body.appendChild(helper);
				helper.select();
				try {
					document.execCommand("copy");
				} catch (err) {}
				document.body.removeChild(helper);
				showCopied();
			}
			if (navigator.clipboard && navigator.clipboard.writeText) {
				navigator.clipboard.writeText(url).then(showCopied, fallbackCopy);
			} else {
				fallbackCopy();
			}
		});
	}

	// Hidden junior's-eye view: open with #junior, or by typing "junior" anywhere.
	var panel = document.getElementById("junior");
	if (!panel) return;
	var hint = panel.getAttribute("data-console");
	if (hint && window.console && console.log) {
		console.log("%c" + hint, "font: 14px/1.5 ui-monospace, monospace;");
	}
	var heading = document.getElementById("h-junior");
	var returnTo = null;
	function open(scroll) {
		if (panel.hidden) returnTo = document.activeElement;
		panel.hidden = false;
		if (scroll && panel.scrollIntoView) panel.scrollIntoView({ block: "start" });
		if (heading && heading.focus) heading.focus({ preventScroll: true });
	}
	function close() {
		panel.hidden = true;
		var target = returnTo && returnTo !== document.body && document.contains && document.contains(returnTo) ? returnTo : shareButton;
		if (target && target.focus) target.focus();
		returnTo = null;
		if (window.location.hash === "#junior" && window.history && history.replaceState) {
			history.replaceState(null, "", window.location.pathname + window.location.search);
		}
	}
	if (window.location.hash === "#junior") open(true);
	window.addEventListener("hashchange", function () {
		if (window.location.hash === "#junior") open(true);
		else panel.hidden = true;
	});
	var typed = "";
	document.addEventListener("keydown", function (event) {
		if (event.ctrlKey || event.metaKey || event.altKey) return;
		var target = event.target;
		if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName || ""))) return;
		if (!event.key || event.key.length !== 1) return;
		typed = (typed + event.key.toLowerCase()).slice(-6);
		if (typed === "junior") open(true);
	});
	var closeButton = document.getElementById("junior-close");
	if (closeButton) closeButton.addEventListener("click", close);
})();
