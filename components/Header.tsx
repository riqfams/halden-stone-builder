import { ArrowRight, LogoMark } from "./Icons";

const NAV = [
  { href: "#story", label: "Story" },
  { href: "#projects", label: "Projects" },
  { href: "#numbers", label: "Numbers" },
  { href: "#contact", label: "Contact" },
];

export default function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-bg/85">
      <div className="gutter-x flex h-14 items-center justify-between md:h-20">
        <a href="#top" className="flex min-h-11 items-center gap-2.5 text-ink no-underline md:gap-3">
          <LogoMark className="h-[18px] w-[18px] md:h-[22px] md:w-[22px]" />
          <span className="font-serif text-[22px] leading-none md:text-[26px]">Halden Stone</span>
          <span className="label mt-0.5 hidden sm:inline">Builders</span>
        </a>

        <nav aria-label="Primary" className="hidden md:block">
          <ul className="m-0 flex list-none gap-10 p-0">
            {NAV.map((n) => (
              <li key={n.href}>
                <a
                  href={n.href}
                  className="label flex min-h-11 items-center text-ink! no-underline transition-colors duration-200 hover:text-amber!"
                >
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <a
          href="#contact"
          className="text-link label flex min-h-11 items-center gap-2.5 text-amber! no-underline"
        >
          Start a project
          <ArrowRight className="btn-arrow" />
        </a>
      </div>

      {/* Mobile: nav links on a second row so every link stays reachable */}
      <nav aria-label="Primary mobile" className="border-t border-line md:hidden">
        <ul className="gutter-x m-0 flex list-none justify-between p-0">
          {NAV.map((n) => (
            <li key={n.href}>
              <a href={n.href} className="label flex min-h-11 items-center text-ink! no-underline">
                {n.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
