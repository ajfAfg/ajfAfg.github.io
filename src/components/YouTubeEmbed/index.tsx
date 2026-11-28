import type { ReactNode } from "react";
import styles from "./index.module.css";

type YouTubeEmbedProps = {
	// 動画の ID（https://www.youtube.com/watch?v=<ID> の <ID>）
	videoId: string;
	// 再生開始位置（秒）。MDX の属性から渡しやすいよう文字列で受け取る
	start?: string;
};

// YouTube の埋め込みプレーヤー。画面幅に合わせて 16:9 で表示する
// 本文に YouTube の URL を 1 行で貼ると、src/remark/embed.ts がこのコンポーネントに変換する
export const YouTubeEmbed = ({
	videoId,
	start,
}: YouTubeEmbedProps): ReactNode => {
	// プライバシー強化モード（再生するまで閲覧者に YouTube の Cookie を付けない）で埋め込む
	const src = new URL(
		`https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}`,
	);
	if (start) src.searchParams.set("start", start);
	return (
		<iframe
			className={styles.player}
			src={src.toString()}
			title="YouTube video player"
			allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
			referrerPolicy="strict-origin-when-cross-origin"
			loading="lazy"
			allowFullScreen
		/>
	);
};
