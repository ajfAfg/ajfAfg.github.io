import { Figure } from "@site/src/components/Figure";
import { ImageRow } from "@site/src/components/ImageRow";
import { SoundCloudEmbed } from "@site/src/components/SoundCloudEmbed";
import { YouTubeEmbed } from "@site/src/components/YouTubeEmbed";
import MDXComponents from "@theme-original/MDXComponents";

// MDX 中で import せずに使えるコンポーネント
export default {
	...MDXComponents,
	Figure,
	ImageRow,
	// src/remark/embed.ts が、本文にベタ貼りした URL をこれらに変換する
	SoundCloudEmbed,
	YouTubeEmbed,
};
