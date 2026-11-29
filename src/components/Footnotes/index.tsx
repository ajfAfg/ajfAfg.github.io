import clsx from "clsx";
import type { ComponentProps, ReactNode } from "react";
import styles from "./index.module.css";

type SectionProps = ComponentProps<"section"> & {
	// remark-gfm が脚注の区画に付ける属性
	"data-footnotes"?: boolean | string;
};

// MDX の <section> の代わりに使う。脚注の区画（data-footnotes 付き）にだけ見た目を当て、
// それ以外の <section> はそのまま出す
export const Section = ({ className, ...props }: SectionProps): ReactNode => (
	<section
		className={clsx(className, props["data-footnotes"] && styles.footnotes)}
		{...props}
	/>
);
