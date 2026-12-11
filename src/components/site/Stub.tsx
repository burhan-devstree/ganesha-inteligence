import { PAGE_BY_HREF } from "@/content/site";
import { PageHero } from "@/components/page/PageHero";

/** Placeholder while a page is being built. */
export function Stub({ href }: { href: string }) {
  const p = PAGE_BY_HREF[href];
  return <PageHero title={p?.title ?? href} line={p?.line ?? ""} />;
}
