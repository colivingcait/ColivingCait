"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { cn } from "@/lib/cn";
import { SHOW_CALCULATORS, SHOW_LISTINGS } from "@/lib/site";

// Primary site navigation — frosted glass, transparent → solid on scroll.
// Mirrors Section 7 of the playbook v2 + the HTML design files exactly.
// Listings is served by the CRM via a rewrite, so it must be a plain <a>
// (next/link would client-navigate inside this app).
// Charcoal heroes sit under the transparent bar. The dark wordmark and
// hamburger disappear on those pages until the bar turns solid.
function hasDarkHero(pathname: string) {
  if (pathname === "/courses" || pathname === "/calculator") return true;
  if (pathname.startsWith("/calculator/")) return true;
  return /^\/courses\/[^/]+$/.test(pathname);
}

const links: { href: string; label: string; plain?: boolean }[] = [
  { href: "/about", label: "About" },
  { href: "/buy-and-sell", label: "Buy & Sell" },
  { href: "/what-is-coliving", label: "What Is Coliving" },
  { href: "/partner-with-me", label: "Partner" },
  { href: "/community", label: "Community" },
  ...(SHOW_LISTINGS
    ? [{ href: "/listings", label: "Listings", plain: true }]
    : []),
  ...(SHOW_CALCULATORS ? [{ href: "/calculator", label: "Calculators" }] : []),
  { href: "/learn", label: "Learn" },
  { href: "/blog", label: "Blog" },
  // /audit is a static page served by a rewrite, so it needs a full page load.
  { href: "/audit", label: "Portfolio Audit", plain: true },
];

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const { status } = useSession();
  const authed = status === "authenticated";
  const onDark = hasDarkHero(pathname) && !scrolled && !open;
  const markColor = onDark ? "bg-white" : "bg-charcoal";

  // Shared desktop link styling (gold underline grows on hover / active).
  const linkClass = (active: boolean) =>
    cn(
      "relative text-[12px] xl:text-[13px] tracking-[0.02em] transition-colors duration-200",
      "after:content-[''] after:absolute after:-bottom-1 after:left-0 after:h-px after:bg-gold",
      "after:transition-[width] after:duration-[350ms] after:ease-brand",
      active
        ? "text-charcoal font-medium after:w-full"
        : "text-warmgray font-normal after:w-0 hover:text-charcoal hover:after:w-full",
    );

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-[200] px-8 lg:px-[60px] transition-all duration-500 ease-brand border-b",
        open
          ? "bg-white border-soft"
          : scrolled
            ? "bg-white/95 [backdrop-filter:blur(24px)] [-webkit-backdrop-filter:blur(24px)] border-soft"
            : "bg-transparent border-transparent",
      )}
    >
      <div className="mx-auto flex w-full max-w-[1320px] items-center justify-between py-5">
        {/* Wordmark */}
        <Link
          href="/"
          aria-label="ColivingCait — home"
          className="inline-flex items-center hover:opacity-70 transition-opacity"
        >
          <Image
            src={onDark ? "/images/colivingcait-logo-light.png" : "/images/colivingcait-logo.png"}
            alt="ColivingCait"
            width={200}
            height={40}
            priority
            className="h-7 w-auto"
          />
        </Link>

        {/* Desktop links */}
        <ul className="hidden lg:flex items-center gap-3 xl:gap-5 list-none">
          {links.map((l) => (
            <li key={l.href}>
              {l.plain ? (
                <a href={l.href} className={linkClass(pathname === l.href || pathname.startsWith(`${l.href}/`))}>
                  {l.label}
                </a>
              ) : (
                <Link href={l.href} className={linkClass(pathname === l.href || pathname.startsWith(`${l.href}/`))}>
                  {l.label}
                </Link>
              )}
            </li>
          ))}

          {/* Account — sign in, or jump to purchased courses */}
          {authed ? (
            <>
              <li>
                <Link
                  href="/courses"
                  className={linkClass(pathname.startsWith("/courses"))}
                >
                  My Courses
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="text-[13px] tracking-[0.02em] text-warmgray/70 hover:text-charcoal transition-colors"
                >
                  Sign Out
                </button>
              </li>
            </>
          ) : (
            <li>
              <Link
                href="/auth/signin?callbackUrl=/courses"
                className={linkClass(pathname.startsWith("/auth"))}
              >
                Sign In
              </Link>
            </li>
          )}

          <li>
            <a
              href="/book"
              className="bg-charcoal text-white px-7 py-3 text-[11px] font-medium uppercase tracking-[0.1em] transition-all duration-300 hover:bg-gold hover:-translate-y-px inline-block"
            >
              Book a Call
            </a>
          </li>
        </ul>

        {/* Mobile toggle */}
        <button
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="lg:hidden inline-flex h-10 w-10 flex-col items-center justify-center gap-[5px] cursor-pointer"
        >
          <span className={cn("block h-[1.5px] w-6 transition", markColor, open && "translate-y-[6.5px] rotate-45")} />
          <span className={cn("block h-[1.5px] w-6 transition", markColor, open && "opacity-0")} />
          <span className={cn("block h-[1.5px] w-6 transition", markColor, open && "-translate-y-[6.5px] -rotate-45")} />
        </button>
      </div>

    </header>

      {/* Full-viewport panel. Kept outside the header so the bar's
          backdrop-filter cannot trap this fixed layer, and opaque so the
          hero cannot show through. */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-[190] overflow-y-auto bg-white">
          <nav className="flex flex-col px-8 pt-28 pb-12">
            {links.map((l) =>
              l.plain ? (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="py-3 text-[13px] tracking-[0.02em] text-charcoal hover:text-gold"
                >
                  {l.label}
                </a>
              ) : (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="py-3 text-[13px] tracking-[0.02em] text-charcoal hover:text-gold"
                >
                  {l.label}
                </Link>
              ),
            )}

            {/* Account */}
            {authed ? (
              <>
                <Link
                  href="/courses"
                  onClick={() => setOpen(false)}
                  className="py-3 text-[13px] tracking-[0.02em] text-charcoal hover:text-gold"
                >
                  My Courses
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    signOut({ callbackUrl: "/" });
                  }}
                  className="py-3 text-left text-[13px] tracking-[0.02em] text-warmgray/70 hover:text-gold"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                href="/auth/signin?callbackUrl=/courses"
                onClick={() => setOpen(false)}
                className="py-3 text-[13px] tracking-[0.02em] text-charcoal hover:text-gold"
              >
                Sign In
              </Link>
            )}

            <a
              href="/book"
              onClick={() => setOpen(false)}
              className="mt-3 bg-charcoal text-white px-7 py-3 text-[11px] font-medium uppercase tracking-[0.1em] text-center hover:bg-gold transition-colors"
            >
              Book a Call
            </a>
          </nav>
        </div>
      )}
    </>
  );
}
