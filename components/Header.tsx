import Link from "next/link";
import { ArrowRight, LogoMark } from "./Icons";

const NAV = [
  { id: "story", label: "Story" },
  { id: "projects", label: "Projects" },
  { id: "numbers", label: "Numbers" },
  { id: "contact", label: "Contact" },
];

/**
 * Same header on every page. On the home page links are in-page anchors
 * (smooth-scrolled by Lenis); elsewhere they route back to the home sections.
 */
export default function Header({ home = true }: { home?: boolean }) {
  const href = (id: string) => (home ? `#${id}` : `/#${id}`);
  const A = home ? "a" : Link;

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-bg/85 [view-transition-name:site-header]">
      <div className="gutter-x flex h-14 items-center justify-between md:h-20">
        <A href={home ? "#top" : "/"} className="flex min-h-11 items-center gap-2.5 text-ink no-underline md:gap-3">
          <LogoMark className="h-[18px] w-[18px] md:h-[22px] md:w-[22px]" />
          <span className="font-serif text-[22px] leading-none md:text-[26px]">Halden Stone</span>
          <span className="label mt-0.5 hidden sm:inline">Builders</span>
        </A>

        <nav aria-label="Primary" className="hidden md:block">
          <ul className="m-0 flex list-none gap-10 p-0">
            {NAV.map((n) => (
              <li key={n.id}>
                <A href={href(n.id)} className="label flex min-h-11 items-center text-ink! no-underline hover:text-amber!">
                  {n.label}
                </A>
              </li>
            ))}
          </ul>
        </nav>

        <A href={href("contact")} className="text-link label flex min-h-11 items-center gap-2.5 text-amber! no-underline">
          Start a project
          <ArrowRight className="btn-arrow" />
        </A>
      </div>

      {/* Mobile: nav links on a second row so every link stays reachable */}
      <nav aria-label="Primary mobile" className="border-t border-line md:hidden">
        <ul className="gutter-x m-0 flex list-none justify-between p-0">
          {NAV.map((n) => (
            <li key={n.id}>
              <A href={href(n.id)} className="label flex min-h-11 items-center text-ink! no-underline">
                {n.label}
              </A>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
