import Link from "@/components/ui/public-link";
import { getPublishedArticles } from "@/lib/blocks/public";
import { ArticleResults } from "./article-results";
import { Container, PageIntro, Section } from "@/components/ui/primitives";
export async function EditorialIndex({ kind, serviceId = "" }: { kind: "guide" | "blog"; serviceId?: string }) {
  const articles = await getPublishedArticles();
  return <><Container><PageIntro eyebrow="Cleaning knowledge" title={kind === "guide" ? "Practical cleaning guides" : "Cleaning questions and insights"}><p>{kind === "guide" ? "Preparation, practical decisions and limitations, with sources and human review." : "Focused answers and perspectives, separate from our step-by-step guide library."}</p></PageIntro></Container><Section><ArticleResults articles={articles} kind={kind} serviceId={serviceId}/><ul className="block-links"><li><Link href="/services">Explore cleaning services</Link></li><li><Link href={kind === "guide" ? "/blog" : "/guides"}>{kind === "guide" ? "Read the blog" : "Browse practical guides"}</Link></li></ul></Section></>;
}
