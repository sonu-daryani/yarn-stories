import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContactForm } from "@/components/ContactForm";
import { PageShell } from "@/components/PageShell";
import { Markdown } from "@/lib/markdown";
import { brand } from "@/lib/brand";
import { getPage } from "@/lib/server/content";

// Policies and other text pages. They are edited in the admin portal (Pages).
export const revalidate = 60;
export const dynamicParams = true;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await getPage((await params).slug);
  if (!page) return { title: "Page not found" };
  return {
    title: page.title,
    description: page.metaDescription || undefined,
    alternates: { canonical: `/${page.slug}` },
    openGraph: { type: "website", siteName: brand.name, locale: "en_IN", url: `/${page.slug}`, title: `${page.title} | ${brand.name}`, description: page.metaDescription || undefined },
  };
}

export default async function TextPage({ params }: Props) {
  const page = await getPage((await params).slug);
  if (!page) notFound();
  return (
    <PageShell>
      <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <h1 className="font-display text-3xl font-bold text-brand-ink sm:text-4xl dark:text-slate-100">{page.title}</h1>
        <div className="mt-8 space-y-4 leading-relaxed text-brand-ink/90 dark:text-slate-300 [&_a]:text-brand-primary [&_a]:underline [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-brand-ink dark:[&_h2]:text-slate-100 [&_h3]:mt-6 [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:space-y-1.5 [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-6">
          <Markdown source={page.body} />
        </div>
        {page.slug === "contact-us" && <ContactForm />}
      </article>
    </PageShell>
  );
}
