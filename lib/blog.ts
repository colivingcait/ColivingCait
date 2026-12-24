import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";

// Blog posts are markdown files in content/blog/<slug>.md. Adding a file is
// enough: the index, the post page and the sitemap all read this folder.
export type PostTopic =
  | "Moving to or from Atlanta"
  | "Sell or keep"
  | "Being a landlord";

export type PostMeta = {
  slug: string;
  title: string;
  description: string;
  topic: PostTopic;
  /** ISO dates, YYYY-MM-DD. */
  date: string;
  updated: string;
};

export type Post = PostMeta & {
  /** Two or three sentences that answer the title on their own. */
  answer: string;
  faqs: Array<{ q: string; a: string }>;
  sources: Array<{ name: string; url: string }>;
  html: string;
};

const DIR = path.join(process.cwd(), "content", "blog");

function readPost(slug: string): Post {
  const { data, content } = matter(
    fs.readFileSync(path.join(DIR, `${slug}.md`), "utf8"),
  );
  return {
    slug,
    title: data.title,
    description: data.description,
    topic: data.topic,
    date: data.date,
    updated: data.updated ?? data.date,
    answer: data.answer,
    faqs: data.faqs ?? [],
    sources: data.sources ?? [],
    html: marked.parse(content, { async: false }) as string,
  };
}

/** Every post, newest first. */
export function getAllPosts(): Post[] {
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".md"))
    .map((f) => readPost(f.replace(/\.md$/, "")))
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
}

export function getPost(slug: string): Post | undefined {
  return getAllPosts().find((p) => p.slug === slug);
}

export function formatDate(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}
