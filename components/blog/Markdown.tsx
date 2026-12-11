import Link from "next/link";
import type { ReactNode } from "react";
import ReferralCta from "@/components/blog/ReferralCta";

// Renders the small Markdown subset the blog posts are written in. See
// lib/blog/index.ts for the syntax. Kept deliberately tiny: posts are our own
// copy, so there is no HTML passthrough and nothing to sanitise.

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/\*\*/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** The ## headings of a body, for the table of contents. */
export function headings(body: string): Array<{ id: string; text: string }> {
  return body
    .split("\n")
    .filter((l) => l.startsWith("## "))
    .map((l) => {
      const text = l.slice(3).trim();
      return { id: slugify(text), text };
    });
}

function inline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|\[(.+?)\]\((.+?)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const key = `${keyBase}-${i++}`;
    if (m[1] !== undefined) {
      out.push(
        <strong key={key} className="font-medium text-charcoal">
          {m[1]}
        </strong>,
      );
    } else {
      const href = m[3];
      const cls = "text-gold-dark underline underline-offset-4 decoration-gold/40 hover:decoration-gold";
      out.push(
        href.startsWith("/") ? (
          <Link key={key} href={href} className={cls}>
            {m[2]}
          </Link>
        ) : (
          <a key={key} href={href} className={cls} target="_blank" rel="noopener noreferrer">
            {m[2]}
          </a>
        ),
      );
    }
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export default function Markdown({ body, source }: { body: string; source: string }) {
  const blocks = body.trim().split(/\n\s*\n/);
  return (
    <>
      {blocks.map((raw, b) => {
        const block = raw.trim();
        const key = `b${b}`;
        if (block === "{{cta}}") return <ReferralCta key={key} source={source} />;
        if (block.startsWith("## ")) {
          const text = block.slice(3).trim();
          return (
            <h2
              key={key}
              id={slugify(text)}
              className="scroll-mt-28 font-heading font-normal tracking-[-0.02em] text-charcoal mt-14 mb-5 leading-[1.15]"
              style={{ fontSize: "clamp(26px, 2.6vw, 34px)" }}
            >
              {inline(text, key)}
            </h2>
          );
        }
        if (block.startsWith("### ")) {
          return (
            <h3 key={key} className="font-heading font-medium text-[22px] text-charcoal mt-9 mb-3">
              {inline(block.slice(4).trim(), key)}
            </h3>
          );
        }
        const lines = block.split("\n").map((l) => l.trim());
        if (lines.every((l) => l.startsWith("- "))) {
          return (
            <ul key={key} className="list-none mb-6">
              {lines.map((l, i) => (
                <li key={i} className="text-[16px] leading-[1.8] text-warmgray py-1.5 flex items-start gap-3">
                  <span className="text-gold text-[7px] mt-[11px] shrink-0">✦</span>
                  <span>{inline(l.slice(2), `${key}-${i}`)}</span>
                </li>
              ))}
            </ul>
          );
        }
        if (lines.every((l) => /^\d+\.\s/.test(l))) {
          return (
            <ol key={key} className="list-none mb-6 counter-reset-none">
              {lines.map((l, i) => (
                <li key={i} className="text-[16px] leading-[1.8] text-warmgray py-2 flex items-start gap-4">
                  <span className="font-heading text-gold text-[22px] leading-[1.2] w-6 shrink-0">{i + 1}</span>
                  <span>{inline(l.replace(/^\d+\.\s/, ""), `${key}-${i}`)}</span>
                </li>
              ))}
            </ol>
          );
        }
        if (lines.every((l) => l.startsWith(">"))) {
          return (
            <aside key={key} className="my-8 bg-cream border-l-2 border-gold px-7 py-6">
              <p className="text-[15.5px] leading-[1.85] text-charcoal">
                {inline(lines.map((l) => l.replace(/^>\s?/, "")).join(" "), key)}
              </p>
            </aside>
          );
        }
        return (
          <p key={key} className="text-[16px] leading-[1.9] text-warmgray mb-6">
            {inline(lines.join(" "), key)}
          </p>
        );
      })}
    </>
  );
}
