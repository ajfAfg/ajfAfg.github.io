import type { ReactNode } from "react";
import styles from "./index.module.css";

type SoundCloudEmbedProps = {
	// 曲やプレイリストのページの URL（例: https://soundcloud.com/<ユーザー>/<曲>）
	url: string;
};

// SoundCloud の埋め込みプレーヤー。画面幅に合わせて表示する
// 本文に SoundCloud の URL を 1 行で貼ると、src/remark/embed.ts がこのコンポーネントに変換する
export const SoundCloudEmbed = ({ url }: SoundCloudEmbedProps): ReactNode => {
	const params = new URLSearchParams({
		url,
		color: "#ff5500",
		auto_play: "false",
		hide_related: "false",
		show_comments: "true",
		show_user: "true",
		show_reposts: "false",
		show_teaser: "true",
		visual: "true",
	});
	return (
		<iframe
			className={styles.player}
			src={`https://w.soundcloud.com/player/?${params}`}
			title="SoundCloud player"
			allow="autoplay; encrypted-media"
			loading="lazy"
		/>
	);
};
