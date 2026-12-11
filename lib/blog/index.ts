import { postsHosting } from "./posts-hosting";
import { postsOperations } from "./posts-operations";

// Blog posts for /blog. Bodies are written in a small Markdown subset that
// lib/blog/markdown.ts renders: "## " and "### " headings, blank-line
// paragraphs, "- " and "1. " lists, "> " callouts, **bold**, [links](/path),
// and a line holding only {{cta}} for the PadSplit referral box.

export type Faq = { q: string; a: string };

export type Post = {
  slug: string;
  title: string;
  /** Meta description, also the card summary on /blog. ~150 characters. */
  description: string;
  /** ISO date. */
  published: string;
  updated?: string;
  category: "PadSplit" | "Coliving" | "Operations" | "Investing";
  readMinutes: number;
  keywords: string[];
  /** Short direct answers shown at the top. AI answer engines quote these. */
  takeaways: string[];
  body: string;
  faqs: Faq[];
  /** Slugs of related posts linked at the bottom. */
  related: string[];
};

export const posts: Post[] = [...postsHosting, ...postsOperations].sort(
  (a, b) => b.published.localeCompare(a.published) || a.title.localeCompare(b.title),
);

export function getPost(slug: string): Post | undefined {
  return posts.find((p) => p.slug === slug);
}

export const CATEGORIES = ["PadSplit", "Coliving", "Operations", "Investing"] as const;
