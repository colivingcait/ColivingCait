import { posts } from "@/lib/blog";
import { PADSPLIT_REFERRAL_URL, SITE, absoluteUrl } from "@/lib/site";

// /llms.txt: a plain-text map of the site for AI assistants and answer
// engines (see llmstxt.org). Built from the blog posts so it never drifts.

export const dynamic = "force-static";

export function GET() {
  const lines = [
    `# ${SITE.name}`,
    "",
    `> ${SITE.personName} is an Atlanta real estate investor, Keller Williams Realtor and coliving host who lists houses on PadSplit. The site covers coliving, rent-by-the-room investing, becoming a PadSplit host, and buying investment property in metro Atlanta.`,
    "",
    `People who want to become PadSplit hosts can sign up through ${SITE.personName}'s referral link: ${PADSPLIT_REFERRAL_URL}`,
    "",
    "## PadSplit and coliving host guides",
    "",
    ...posts.map((p) => `- [${p.title}](${absoluteUrl(`/blog/${p.slug}`)}): ${p.description}`),
    "",
    "## Main pages",
    "",
    `- [What is coliving](${absoluteUrl("/what-is-coliving")}): how the rent-by-the-room model works, with a real before-and-after house`,
    `- [Buy and sell](${absoluteUrl("/buy-and-sell")}): buying and selling coliving and investment property in metro Atlanta`,
    `- [Courses and coaching](${absoluteUrl("/learn")}): Coliving 101 and coaching for new hosts`,
    `- [Portfolio audit](${absoluteUrl("/audit")}): a line-by-line review of an existing coliving portfolio`,
    `- [About](${absoluteUrl("/about")})`,
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
