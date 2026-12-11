"use client";

import { analytics } from "@/lib/analytics";
import { PADSPLIT_REFERRAL_URL } from "@/lib/site";

// The "list your house on PadSplit" box used inside and after blog posts.
// Every one points at Caitlyn's referral link, and the click is logged in
// PostHog with the post it came from so we can see which posts convert.

export function trackReferralClick(source: string) {
  analytics()?.capture("padsplit_referral_click", { source });
}

export default function ReferralCta({
  source,
  dark = false,
}: {
  source: string;
  dark?: boolean;
}) {
  return (
    <div
      className={`not-prose my-12 p-8 lg:p-10 border ${
        dark ? "bg-charcoal border-charcoal text-white" : "bg-cream border-brand"
      }`}
    >
      <span className={`eyebrow ${dark ? "!text-gold-light" : ""}`}>Become a PadSplit Host</span>
      <h3
        className={`font-heading font-normal tracking-[-0.02em] leading-[1.15] mb-4 ${dark ? "text-white" : "text-charcoal"}`}
        style={{ fontSize: "clamp(24px, 2.4vw, 32px)" }}
      >
        Ready to list your house by the room?{" "}
        <em className="italic text-gold font-light">Start with my link.</em>
      </h3>
      <p className={`text-[15px] leading-[1.8] mb-7 max-w-[560px] ${dark ? "text-white/75" : "text-warmgray"}`}>
        I host my own Atlanta coliving homes on PadSplit. Sign up through my referral link, and if
        you get stuck on setup, pricing or your first members, send me a message. I&apos;ve been
        where you are.
      </p>
      <a
        href={PADSPLIT_REFERRAL_URL}
        target="_blank"
        rel="noopener sponsored"
        className="btn-gold"
        onClick={() => trackReferralClick(source)}
      >
        Sign up as a PadSplit host
      </a>
      <p className={`mt-5 text-[12px] leading-[1.6] ${dark ? "text-white/50" : "text-warmgray-light"}`}>
        Disclosure: this is my referral link. PadSplit may pay me a referral fee if you list a
        property. It costs you nothing.
      </p>
    </div>
  );
}
