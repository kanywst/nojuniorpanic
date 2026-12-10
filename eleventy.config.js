import { HtmlBasePlugin } from "@11ty/eleventy";
import { load as loadYaml } from "js-yaml";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

export default function (eleventyConfig) {
	eleventyConfig.addPlugin(HtmlBasePlugin);
	eleventyConfig.addDataExtension("yaml,yml", (contents) => loadYaml(contents));

	eleventyConfig.addFilter("findByCode", (list, code) => list.find((item) => item.code === code));
	eleventyConfig.addFilter("exceptCode", (list, code) => list.filter((item) => item.code !== code));

	// Cache-bust assets: Pages serves them with max-age=600, so new HTML could meet old CSS.
	eleventyConfig.addFilter("v", (file) => createHash("sha256").update(readFileSync(`src/${file}`)).digest("hex").slice(0, 10));

	eleventyConfig.addPassthroughCopy("src/styles.css");
	eleventyConfig.addPassthroughCopy("src/script.js");
	eleventyConfig.addPassthroughCopy("src/img");
}

export const config = {
	dir: { input: "src", output: "_site", data: "_data" },
	templateFormats: ["njk"],
	htmlTemplateEngine: "njk",
	pathPrefix: process.env.PATH_PREFIX || "/",
};
