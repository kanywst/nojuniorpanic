import { HtmlBasePlugin } from "@11ty/eleventy";
import { load as loadYaml } from "js-yaml";

export default function (eleventyConfig) {
	eleventyConfig.addPlugin(HtmlBasePlugin);
	eleventyConfig.addDataExtension("yaml,yml", (contents) => loadYaml(contents));

	eleventyConfig.addFilter("findByCode", (list, code) => list.find((item) => item.code === code));
	eleventyConfig.addFilter("exceptCode", (list, code) => list.filter((item) => item.code !== code));

	eleventyConfig.addPassthroughCopy("src/styles.css");
	eleventyConfig.addPassthroughCopy("src/script.js");
	eleventyConfig.addPassthroughCopy("src/favicon.svg");
}

export const config = {
	dir: { input: "src", output: "_site", data: "_data" },
	templateFormats: ["njk"],
	htmlTemplateEngine: "njk",
	pathPrefix: process.env.PATH_PREFIX || "/",
};
