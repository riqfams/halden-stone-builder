import { ArrowUp, LogoMark } from "./Icons";

export default function SiteFooter() {
  return (
    <footer className="cv-auto gutter-x bg-bg">
      <div className="flex flex-col gap-2.5 border-t border-line pt-6 pb-8 text-xs leading-normal text-muted md:grid md:h-[88px] md:grid-cols-3 md:items-center md:gap-6 md:py-0">
        <span className="order-2 flex items-center gap-2.5 md:order-none">
          <LogoMark className="hidden h-4 w-4 md:block" />© 2026 Halden Stone Builders
        </span>
        <span className="order-1 md:order-none md:justify-self-center md:text-center">
          Concept site by Ariq. Halden Stone Builders is a fictional company.
        </span>
        <a
          href="#top"
          className="text-link label order-3 flex min-h-11 items-center gap-2 text-ink! no-underline md:justify-self-end"
        >
          Back to top
          <ArrowUp className="text-amber" />
        </a>
      </div>
    </footer>
  );
}
