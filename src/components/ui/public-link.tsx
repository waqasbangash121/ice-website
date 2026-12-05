import NextLink from "next/link";
import type { ComponentProps } from "react";
import { publicHref } from "@/lib/canonical-url";
export default function PublicLink({ href, ...props }: ComponentProps<typeof NextLink>) {
  const target = typeof href === "string" ? publicHref(href) : {
    ...href, pathname: !href.protocol && !href.host && !href.hostname && typeof href.pathname === "string" ? publicHref(href.pathname) : href.pathname,
  };
  return <NextLink {...props} href={target} />;
}
