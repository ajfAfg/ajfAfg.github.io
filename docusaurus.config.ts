import fs from "node:fs";
import type * as Preset from "@docusaurus/preset-classic";
import type { Config } from "@docusaurus/types";
import { themes as prismThemes } from "prism-react-renderer";
import { slidesFetchPlugin } from "./src/components/RecentSlides/slidesFetchPlugin";
import { techArticlesFetchPlugin } from "./src/components/RecentTechArticles/techArticlesFetchPlugin";
import { remarkEmbed } from "./src/remark/embed";
import { remarkImageRowInsideFigure } from "./src/remark/imageRowInsideFigure";

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

const title = "ajfAfg's House";

const defaultLocale = "ja";

// NOTE:
// `pathname://` のリンクにはロケールのパス（`/en` など）が自動で付かないため、
// ビルド中のロケールを見て、フィードへのリンクを英語版なら英語版のフィードに向ける。
// DOCUSAURUS_CURRENT_LOCALE は Docusaurus がロケールごとに設定する環境変数で、
// config はロケールごとに読み込み直される。
// `docusaurus start` をロケール指定なしで起動すると "undefined" という文字列になる。
// 参考: https://github.com/facebook/docusaurus/issues/4542
const currentLocale = process.env.DOCUSAURUS_CURRENT_LOCALE;
const localePathPrefix =
	currentLocale &&
	currentLocale !== "undefined" &&
	currentLocale !== defaultLocale
		? `/${currentLocale}`
		: "";

// NOTE:
// 英訳のない記事も、デフォルトでは英語版サイトに日本語の原文のまま作られる。
// すると同じ内容のページが日英の2つの URL に存在することになり、
// Google が日本語版を重複ページとして扱ってインデックスしなくなる。
// そこで、英語版などデフォルト以外のロケールのビルドでは、翻訳のない記事を除外する。
// 日本語版の記事の言語切り替えから英語版に移ると 404 になるが、それは許容する。
// 参考: https://support.google.com/webmasters/answer/7440203#duplicate_page_with_proper_canonical_tag
const untranslatedBlogDirs = localePathPrefix
	? fs
			.readdirSync("blog", { withFileTypes: true })
			.filter((entry) => entry.isDirectory())
			.map((entry) => entry.name)
			.filter(
				(name) =>
					!fs.existsSync(
						`i18n/${currentLocale}/docusaurus-plugin-content-blog/${name}`,
					),
			)
	: [];

const config: Config = {
	title,
	tagline: "健康指向エンジニア",
	favicon: "img/favicon.ico",

	// Future flags, see https://docusaurus.io/docs/api/docusaurus-config#future
	future: {
		v4: true, // Improve compatibility with the upcoming Docusaurus v4
	},

	// Set the production url of your site here
	url: "https://ajfafg.github.io/",
	// Set the /<baseUrl>/ pathname under which your site is served
	// For GitHub pages deployment, it is often '/<projectName>/'
	baseUrl: "/",

	// NOTE:
	// GitHub Pages は末尾スラッシュなしの URL を末尾スラッシュ付きの URL へ 301 リダイレクトする。
	// canonical や sitemap の URL をリダイレクト後の URL に揃えるため、末尾スラッシュを付ける。
	// 参考: https://docusaurus.io/docs/api/docusaurus-config#trailingSlash
	trailingSlash: true,

	// GitHub pages deployment config.
	// If you aren't using GitHub pages, you don't need these.
	organizationName: "ajfAfg", // Usually your GitHub org/user name.
	projectName: "ajfAfg.github.io", // Usually your repo name.

	onBrokenLinks: "throw",
	onBrokenMarkdownLinks: "warn",

	// Even if you don't use internationalization, you can use this field to set
	// useful metadata like html lang. For example, if your site is Chinese, you
	// may want to replace "en" with "zh-Hans".
	i18n: {
		defaultLocale,
		locales: ["ja", "en"],
	},

	presets: [
		[
			"classic",
			{
				docs: false,
				blog: {
					showReadingTime: true,
					feedOptions: {
						type: ["rss", "atom"],
						xslt: true,
					},
					// Please change this to your repo.
					// Remove this to remove the "edit this page" links.
					editUrl:
						"https://github.com/facebook/docusaurus/tree/main/packages/create-docusaurus/templates/shared",
					// Useful options to enforce blogging best practices
					onInlineTags: "warn",
					onInlineAuthors: "warn",
					onUntruncatedBlogPosts: "warn",
					remarkPlugins: [remarkImageRowInsideFigure, remarkEmbed],
					exclude: [
						// Docusaurus のデフォルトの除外パターン
						"**/_*.{js,jsx,ts,tsx,md,mdx}",
						"**/_*/**",
						"**/*.test.{js,jsx,ts,tsx}",
						"**/__tests__/**",
						...untranslatedBlogDirs.map((dir) => `${dir}/**`),
					],
				},
				pages: {
					remarkPlugins: [remarkImageRowInsideFigure, remarkEmbed],
				},
				theme: {
					customCss: "./src/css/custom.css",
				},
			} satisfies Preset.Options,
		],
	],

	themeConfig: {
		// Replace with your project's social card
		image: "/img/og-image.drawio.png",
		navbar: {
			title,
			logo: {
				alt: "ajfAfg's Logo",
				src: "img/ajfAfg.png",
			},
			items: [
				{ type: "localeDropdown", position: "right" },
				{ to: "/profile", label: "Profile", position: "right" },
				{ to: "/product", label: "Product", position: "right" },
				{ to: "/blog", label: "Blog", position: "right" },
				{
					href: "https://zenn.dev/arjef",
					label: "Blog (Tech)",
					position: "right",
				},
				{
					href: "https://www.docswell.com/user/ajfAfg",
					label: "Slide",
					position: "right",
				},
				{
					href: "https://github.com/ajfAfg",
					label: "GitHub",
					position: "right",
				},
			],
		},
		footer: {
			style: "dark",
			links: [
				{ label: "RSS", href: `pathname://${localePathPrefix}/blog/rss.xml` },
				{ label: "Atom", href: `pathname://${localePathPrefix}/blog/atom.xml` },
			],
			copyright: `Copyright © ${new Date().getFullYear()} ajfAfg`,
		},
		prism: {
			theme: prismThemes.github,
			darkTheme: prismThemes.dracula,
		},
	} satisfies Preset.ThemeConfig,

	plugins: [
		[techArticlesFetchPlugin, {}],
		[slidesFetchPlugin, {}],

		// NOTE:
		// 個人ブログ刷新にあたって、ブログ記事の URL が変更されたため、
		// 古い URL から新しい URL へのリダイレクトを設定している。
		// 古い URL は日本語版にしかないため、英語版などデフォルト以外のロケールでは作らない
		// （リダイレクト先の記事が除外されていると、ビルドエラーになる）。
		[
			"@docusaurus/plugin-client-redirects",
			{
				redirects: localePathPrefix
					? []
					: [
							{
								from: "/giiku-camp-vol5-2022",
								to: "/blog/giiku-camp-vol5-2022",
							},
							{
								from: "/hello-world",
								to: "/blog/hello-world",
							},
							{
								from: "/giiku-camp-vol7-2022",
								to: "/blog/giiku-camp-vol7-2022",
							},
							{
								from: "/yumemi-frontend-1day-2022",
								to: "/blog/yumemi-frontend-1day-2022",
							},
							{
								from: "/chatwork-summer-internship-2022",
								to: "/blog/chatwork-summer-internship-2022",
							},
							{
								from: "/cybozu-intenship-2022",
								to: "/blog/cybozu-intenship-2022",
							},
							{
								from: "/cybozu-offer-acceptance",
								to: "/blog/cybozu-offer-acceptance",
							},
							{
								from: "/geek-ten-2023",
								to: "/blog/geek-ten-2023",
							},
							{
								from: "/taimen-ceed-in-kochi-2023",
								to: "/blog/taimen-ceed-in-kochi-2023",
							},
							{
								from: "/sasaetesou-tech-no1",
								to: "/blog/sasaetesou-tech-no1",
							},
						],
			},
		],
	],
};

export default config;
