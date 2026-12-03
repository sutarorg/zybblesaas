import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { SITE } from "@/content/site";
import { PageHero } from "@/components/layout/PageHero";
import { Container } from "@/components/ui/Section";
import { ContactForm } from "@/components/contact/ContactForm";
import { Mail } from "@/components/ui/Icons";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description:
    "Ask a question about Zybble, credits, exports or your account. Send a message and a person will reply.",
  path: "/contact",
});

const ROUTES = [
  {
    title: "Before you write",
    body: "The Help Center covers credits, uploads, exports and billing. If your question is answered there you will get an answer faster.",
    href: "/help-center",
    label: "Open the Help Center",
  },
  {
    title: "Something went wrong with a generation",
    body: "Include the project name and roughly when it ran. Credits consumed by a failure on our side are returned.",
    href: "/help-center#generation-failed",
    label: "Read about failed generations",
  },
  {
    title: "Privacy or data requests",
    body: "Tell us what you want deleted or exported and which account it belongs to. The Privacy Policy explains what we hold.",
    href: "/privacy",
    label: "Read the Privacy Policy",
  },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Tell us what you need."
        lede="One form, four fields. Use it for product questions, credits and billing, a generation that failed, or a privacy request — and say as much as you like in the message."
      />

      <section className="section-y">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-14">
            <div>
              <ContactForm />
            </div>

            <div id="support" className="flex scroll-mt-28 flex-col gap-4">
              <div className="rounded-card border border-line bg-surface p-6">
                <span className="flex size-10 items-center justify-center rounded-control bg-violet-light text-violet">
                  <Mail className="size-[18px]" />
                </span>
                <h2 className="mt-4 text-lg font-semibold text-ink">
                  Email us directly
                </h2>
                <p className="mt-2 text-base leading-relaxed text-body">
                  If you would rather not use a form, write to{" "}
                  <a
                    href={`mailto:${SITE.supportEmail}`}
                    className="zy-link break-words"
                  >
                    {SITE.supportEmail}
                  </a>
                  . It reaches the same place.
                </p>
              </div>

              {ROUTES.map((route) => (
                <div
                  key={route.title}
                  className="rounded-card border border-line bg-white p-6"
                >
                  <h2 className="text-lg font-semibold text-ink">
                    {route.title}
                  </h2>
                  <p className="mt-2 text-base leading-relaxed text-body">
                    {route.body}
                  </p>
                  <Link
                    href={route.href}
                    className="zy-link mt-3 inline-block text-base"
                  >
                    {route.label}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
