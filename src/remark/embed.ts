import type { Paragraph, Root, RootContent } from "mdast";
import type { MdxJsxFlowElement } from "mdast-util-mdx-jsx";
import type { Plugin } from "unified";

// 変換先のコンポーネント名と、そのコンポーネントに渡す属性（MDX の属性なので値は文字列）
type Embed = {
	component: "YouTubeEmbed" | "SoundCloudEmbed";
	props: Record<string, string>;
};

// YouTube の t パラメータ（例: 90、90s、1m30s、1h2m3s）を秒に変換する
const parseYouTubeTime = (t: string | null): number | undefined => {
	if (!t) return undefined;
	if (/^\d+$/.test(t)) return Number(t);
	const match = t.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/);
	if (!match || match[0] === "") return undefined;
	const [, h = "0", m = "0", s = "0"] = match;
	return Number(h) * 3600 + Number(m) * 60 + Number(s);
};

const toYouTubeEmbed = (url: URL): Embed | undefined => {
	const host = url.hostname.replace(/^(www|m|music)\./, "");
	let videoId: string | undefined;
	if (host === "youtu.be") {
		videoId = url.pathname.slice(1);
	} else if (host === "youtube.com") {
		if (url.pathname === "/watch") {
			videoId = url.searchParams.get("v") ?? undefined;
		} else {
			videoId = url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1];
		}
	}
	if (!videoId || !/^[\w-]+$/.test(videoId)) return undefined;

	const start = parseYouTubeTime(url.searchParams.get("t"));
	return {
		component: "YouTubeEmbed",
		props: start ? { videoId, start: String(start) } : { videoId },
	};
};

const toSoundCloudEmbed = (url: URL): Embed | undefined => {
	const host = url.hostname.replace(/^(www|m)\./, "");
	// soundcloud.com/<ユーザー>/<曲 or sets/プレイリスト> の形だけを対象にする
	if (host !== "soundcloud.com" || url.pathname.split("/").length < 3) {
		return undefined;
	}
	// 共有リンクに付く ?si=... などは不要なので落とす
	return {
		component: "SoundCloudEmbed",
		props: { url: `https://soundcloud.com${url.pathname}` },
	};
};

const toEmbed = (href: string): Embed | undefined => {
	let url: URL;
	try {
		url = new URL(href);
	} catch {
		return undefined;
	}
	return toYouTubeEmbed(url) ?? toSoundCloudEmbed(url);
};

// 段落がリンク 1 つだけで、そのリンクの文字列が URL そのもの（Markdown にベタ貼りした URL）なら、その URL を返す
// `[曲名](URL)` のように文字列を付けたリンクは、文中のリンクとして書いたものなので対象外にする
const bareLinkUrl = (paragraph: Paragraph): string | undefined => {
	const children = paragraph.children.filter(
		(child) => !(child.type === "text" && child.value.trim() === ""),
	);
	const [link] = children;
	if (children.length !== 1 || link.type !== "link") return undefined;
	const [text] = link.children;
	if (
		link.children.length !== 1 ||
		text.type !== "text" ||
		text.value !== link.url
	) {
		return undefined;
	}
	return link.url;
};

const toJsxElement = ({ component, props }: Embed): MdxJsxFlowElement => ({
	type: "mdxJsxFlowElement",
	name: component,
	attributes: Object.entries(props).map(([name, value]) => ({
		type: "mdxJsxAttribute",
		name,
		value,
	})),
	children: [],
});

// YouTube と SoundCloud の URL を本文の直下に 1 行でベタ貼りすると、埋め込みプレーヤー
// （src/components の YouTubeEmbed / SoundCloudEmbed）に変換する
// 箇条書きや引用の中の URL は、参考リンクとして並べている場合があるので変換しない
// コンポーネントは src/theme/MDXComponents.tsx で登録しているので、記事側での import は不要
export const remarkEmbed: Plugin<[], Root> = () => (tree) => {
	tree.children = tree.children.map((child): RootContent => {
		if (child.type !== "paragraph") return child;
		const href = bareLinkUrl(child);
		const embed = href && toEmbed(href);
		return embed ? toJsxElement(embed) : child;
	});
};
