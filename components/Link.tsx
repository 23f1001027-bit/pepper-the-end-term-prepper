import NextLink from "next/link";
import type { ComponentProps } from "react";

/**
 * next/link, minus the automatic preloading. Pages here are full of links, and preloading every visible one meant
 * dozens of requests per page view: enough for a busy evening to eat a free hosting plan's monthly allowance.
 * Pages are static and served from a CDN, so loading them on click is still quick.
 */
export default function Link(props: ComponentProps<typeof NextLink>) {
  return <NextLink prefetch={false} {...props} />;
}
