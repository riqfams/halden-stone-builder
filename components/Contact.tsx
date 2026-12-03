"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { useContactAnimation } from "@/hooks/useContactAnimation";
import { Alert, ArrowRight, Check } from "./Icons";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const EMAIL_ERROR = "Add the full address, e.g. name@company.com";

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="field flex flex-col gap-2 md:gap-2.5">
      <label htmlFor={id} className="label">
        {label}
      </label>
      <div className="relative">
        {children}
        <span aria-hidden="true" className="field-line pointer-events-none absolute inset-x-0 bottom-0 h-px bg-amber" />
      </div>
    </div>
  );
}

const inputCls =
  "block w-full rounded-none border-0 border-b border-muted/60 bg-transparent p-0 font-sans text-[17px] text-ink placeholder:text-muted md:text-lg";

export default function Contact() {
  const root = useRef<HTMLElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  useContactAnimation(root);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); // no page reload, no network call
    if (!EMAIL_RE.test(email.trim())) {
      setError(EMAIL_ERROR);
      emailRef.current?.focus();
      return;
    }
    setError(null);
    setSent(true);
  };

  return (
    <section
      ref={root}
      id="contact"
      aria-labelledby="contact-title"
      className="relative overflow-hidden bg-bg pt-[140px] pb-16 md:pt-[120px] md:pb-24"
    >
      {/* The finished hero building, faint behind the form */}
      <div className="pointer-events-none absolute top-[150px] left-[40px] w-[440px] opacity-[0.08] md:top-10 md:left-[60%] md:w-[660px]">
        {/* Static file: same drawing, no hydration cost. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/building-finished.svg" alt="" width={660} height={520} loading="lazy" decoding="async" className="block h-auto w-full" />
      </div>

      <div className="gutter-x relative">
        <div className="flex items-center justify-between border-b border-line pb-4 md:pb-5">
          <span className="label">(05) — Contact</span>
          <span className="label">Taking on projects for 2027</span>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-12 md:mt-10 md:grid-cols-12 md:gap-6">
          {/* Headline + details */}
          <div className="flex flex-col gap-10 md:col-span-7 md:gap-16">
            <h2
              id="contact-title"
              data-contact-headline
              className="m-0 -ml-0.5 font-serif text-[76px] leading-[0.88] font-normal tracking-[-0.03em] md:-ml-1.5 md:text-[clamp(96px,11.1vw,160px)]"
            >
              <span className="block overflow-hidden pb-[0.08em]">
                <span data-contact-line data-reveal className="block">
                  Let’s build
                </span>
              </span>
              <span className="block overflow-hidden pb-[0.08em]">
                <span data-contact-line data-reveal className="block">
                  <em className="italic">yours</em>
                  <span data-contact-stop data-reveal className="inline-block text-amber">
                    .
                  </span>
                </span>
              </span>
            </h2>

            <dl className="m-0 grid grid-cols-1 gap-5 border-t border-line pt-6 md:grid-cols-3 md:gap-6 md:pt-7">
              <div className="flex flex-col gap-1.5 md:gap-2.5">
                <dt className="label">Studio</dt>
                <dd className="m-0 text-[15px] leading-[1.55]">14 Quay Lane, Harbour District</dd>
              </div>
              <div className="flex flex-col gap-1.5 md:gap-2.5">
                <dt className="label">Email</dt>
                <dd className="m-0 text-[15px] leading-[1.55]">
                  <a href="mailto:hello@haldenstone.example" className="text-ink underline-offset-4 hover:text-amber">
                    hello@haldenstone.example
                  </a>
                </dd>
              </div>
              <div className="flex flex-col gap-1.5 md:gap-2.5">
                <dt className="label">Phone</dt>
                <dd className="m-0 text-[15px] leading-[1.55]">
                  <a href="tel:+15550142290" className="text-ink no-underline hover:text-amber">
                    +1 (555) 014 2290
                  </a>
                </dd>
              </div>
            </dl>
          </div>

          {/* Form */}
          <form noValidate onSubmit={onSubmit} className="flex flex-col gap-7 md:col-span-5 md:gap-9 md:pt-3">
            <Field id="contact-name" label="Name">
              <input id="contact-name" name="name" type="text" autoComplete="name" placeholder="Your full name" className={`${inputCls} h-11`} />
            </Field>

            <div className="flex flex-col gap-2">
              <Field id="contact-email" label="Email">
                <input
                  ref={emailRef}
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? "contact-email-error" : undefined}
                  className={`${inputCls} h-11 ${error ? "border-b-2 border-ink" : ""}`}
                />
              </Field>
              {error && (
                <p id="contact-email-error" role="alert" className="m-0 flex items-center gap-2 text-[13px] text-ink">
                  <Alert />
                  {error}
                </p>
              )}
            </div>

            <Field id="contact-message" label="Message">
              <textarea
                id="contact-message"
                name="message"
                rows={4}
                placeholder="Tell us about the site, the scale and the timeline."
                className={`${inputCls} h-[112px] resize-none pt-2.5 leading-normal md:h-[120px]`}
              />
            </Field>

            <div className="flex flex-col-reverse gap-4 md:flex-row md:items-center md:justify-between md:gap-6">
              <p className="m-0 text-[13px] leading-normal text-muted">We reply within two working days.</p>
              <button
                type="submit"
                className="btn-primary relative flex h-[52px] w-full cursor-pointer items-center justify-between gap-3.5 overflow-hidden rounded-none border-0 bg-amber px-6 font-sans text-[13px] font-semibold tracking-[0.16em] text-bg uppercase md:h-14 md:w-auto md:justify-start md:px-7"
              >
                <span aria-hidden="true" className="btn-wipe absolute inset-0 bg-ink" />
                <span className="relative" aria-live="polite">
                  {sent ? "Received" : "Send enquiry"}
                </span>
                <span className="relative">
                  {sent ? <Check /> : <ArrowRight className="btn-arrow" />}
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
