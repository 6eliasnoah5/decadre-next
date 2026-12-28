import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { CONTACT_EMAIL, INSTAGRAM_URL } from "@/lib/site";
import { HOME_PATHS, localeAlternates, projectPaths } from "@/lib/i18n-meta";
import { projectMeta, VISIBLE_PROJECTS } from "@/lib/content";
import { getSections, type Section, type SectionKey } from "@/lib/sections";
import Gallery from "@/components/Gallery";
import MagneticLink from "@/components/motion/MagneticLink";
import HeroFrame from "@/components/motion/HeroFrame";
import PanelReveal from "@/components/motion/PanelReveal";
import ReadingFocus from "@/components/motion/ReadingFocus";
import HeroReveal from "@/components/motion/HeroReveal";
import TextReveal from "@/components/motion/TextReveal";
import StickyNumbers from "@/components/motion/StickyNumbers";
import { SiteHeaderBar, SiteFooter } from "@/components/site/SiteChrome";

// Startseite. Alle Texte aus messages/<locale>.json, Sektions-IDs je Sprache.
// Reihenfolge: Hero, [ 01 ] décadre (Text, Stichwortzeile, Portrait),
// projekte (Galerie, nur mit echten Projekten), kontakt. Die Nummern kommen
// aus src/lib/sections.ts.

type ContactMeta = { label: string; value: string; link?: "email" | "instagram" };

function metaValue({ value, link }: ContactMeta) {
  if (!value) return null;
  if (link === "email") return <a href={`mailto:${CONTACT_EMAIL}`}>{value}</a>;
  if (link === "instagram") {
    return <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">{value}</a>;
  }
  return value;
}

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  return { alternates: localeAlternates(locale, HOME_PATHS) };
}

export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const sections = await getSections(locale);
  const section = (key: SectionKey) => sections.find((x) => x.key === key);
  const decadre = section("decadre")!;
  const projekte = section("projekte");
  const kontakt = section("kontakt")!;

  // Abschnittskopf: Nummer, Ueberschrift und hint auf einer Grundlinie
  // (Raster auto / 1fr / auto, align-items: baseline). Die Ueberschrift
  // ersetzt das fruehere Label.
  const sectionHead = (s: Section, title: ReactNode) => (
    <div className="section-head">
      <span className="section-head__num">{s.num}</span>
      {title}
      <span className="section-head__hint">{s.hint}</span>
    </div>
  );

  // Klebende Abschnittsnummer, direktes Kind der <section> (siehe
  // StickyNumbers); ohne JS / bei reduced motion ausgeblendet.
  const sectionPin = (s: Section) => (
    <div className="section-pin" aria-hidden="true">
      <div className="container">
        <span className="section-pin__num">{s.num}</span>
      </div>
    </div>
  );

  const heroWords = ["Form", "Frame", "Friction"].map((word) => <span key={word}>{word}</span>);

  const paragraphs = (items: string[]) =>
    items.map((p) => <p key={p.slice(0, 40)} data-split="" data-read="">{p}</p>);

  return (
    <>
      <SiteHeaderBar locale={locale} paths={HOME_PATHS} onHome />

      <main id="top">

        {/* ============ HERO ============ */}
        {/* Papierebene und darunter dieselbe Flaeche mit Portrait; HeroFrame
            zeigt die untere nur innerhalb des Rahmens. */}
        <section className="hero" aria-label={t("hero.label")}>
          <div className="hero__stage">
            <div className="hero__overlay">
              <h1 className="hero__title">{heroWords}</h1>
              <div className="hero__bar">
                <div className="hero__caption">{t("hero.caption")}</div>
                <a className="hero__scroll" href={`#${decadre.id}`}>{t("hero.scroll")}</a>
              </div>
            </div>
            <HeroFrame label={t("hero.frameLabel")} hint={t("hero.frameHint")}>
              {/* eslint-disable-next-line @next/next/no-img-element -- statisches Portrait, bewusst ohne next/image */}
              <img className="hero__photo" src="/images/about-portrait.jpeg" alt="" fetchPriority="high" />
              <div className="hero__overlay">
                <p className="hero__title">{heroWords}</p>
                <div className="hero__bar">
                  <span className="hero__caption">{t("hero.caption")}</span>
                  <span className="hero__scroll">{t("hero.scroll")}</span>
                </div>
              </div>
            </HeroFrame>
          </div>
        </section>

        {/* ============ [ 01 ] DÉCADRE — wer, warum, was; Text und Portrait ============ */}
        <section className={projekte ? "section section--close-bottom" : "section"} id={decadre.id} aria-label={decadre.label}>
          {sectionPin(decadre)}
          <div className="container">
            {sectionHead(
              decadre,
              <h2 className="section-title section-title--stack">
                {(t.raw("decadre.title") as string[]).map((line) => (
                  <span key={line} data-split="">{line}</span>
                ))}
              </h2>,
            )}
            <div className="about__body">
              <div className="about__copy">
                {paragraphs(t.raw("decadre.summary") as string[])}
                {/* Ausfuehrlicher Text, klappt auch ohne JS auf */}
                <details className="about__more">
                  <summary data-cursor="fill">{t("decadre.more")}</summary>
                  {(t.raw("decadre.body") as string[]).map((p) => <p key={p.slice(0, 40)}>{p}</p>)}
                </details>
                <p className="work__note">{t("decadre.keywords")}</p>
              </div>
              <div className="about__slot">
                {/* Portrait 4:5, austauschbar; auf Mobil vor dem Text (CSS order) */}
                {/* eslint-disable-next-line @next/next/no-img-element -- statisches Portrait, bewusst ohne next/image */}
                <img className="about__slot-media" src="/images/about-portrait.jpeg" alt={t("decadre.portraitAlt")} />
                {/* Zaehler fuellt ReadingFocus, ohne JS bleibt er leer */}
                <span className="about__count" aria-hidden="true" />
              </div>
            </div>
          </div>
        </section>

        {/* ============ PROJEKTE — Galerie, entfaellt ohne echte Projekte ============ */}
        {projekte && (
          <section className="section section--close-top" id={projekte.id} aria-label={projekte.label}>
            {sectionPin(projekte)}
            {/* Galerie bringt eigene Container mit, die Spur laeuft ueber die volle Breite */}
            <Gallery
              items={VISIBLE_PROJECTS.map((p) => ({
                slug: p.slug,
                href: projectPaths(p.slug)[locale],
                title: p.title[locale],
                meta: projectMeta(p, locale, false),
                poster: p.poster,
              }))}
              texts={{
                num: projekte.num,
                hint: projekte.hint,
                title: t("projekte.title"),
                intro: t("projekte.intro"),
                prev: t("projekte.prev"),
                next: t("projekte.next"),
                prevLabel: t("projekte.prevLabel"),
                nextLabel: t("projekte.nextLabel"),
                regionLabel: t("projekte.regionLabel"),
                imageFollows: t("projekte.imageFollows"),
              }}
            />
          </section>
        )}

        {/* ============ KONTAKT ============ */}
        <section className="section section--ink" id={kontakt.id} aria-label={kontakt.label}>
          {sectionPin(kontakt)}
          <div className="container">
            {sectionHead(kontakt, <h2 className="section-title" data-split="">{t("contact.title")}</h2>)}

            <p className="contact__big">
              <MagneticLink href={`mailto:${CONTACT_EMAIL}`} split>{t("contact.big")}</MagneticLink>
            </p>

            {/* Aufruf an Leute, die Projekte mit umsetzen wollen */}
            <div className="join">
              <p className="join__text" data-split="">{t("contact.joinText")}</p>
              <a
                className="join__link"
                href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(t("contact.joinSubject"))}`}
              >
                {t("contact.joinLink")}
              </a>
            </div>

            {/* Eintraege im Raster (mobil zwei Spalten). Ein leerer
                Wert laesst die Zelle stehen, damit das Raster nicht umbricht. */}
            <dl className="contact__meta">
              {(t.raw("contact.meta") as ContactMeta[]).map((item, i) => (
                <div className="col" key={i}>
                  <dt className="lbl">{item.label}</dt>
                  <dd>{metaValue(item)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

      </main>

      <HeroReveal />
      <TextReveal />
      <ReadingFocus />
      <PanelReveal />
      <StickyNumbers />
      <SiteFooter locale={locale} />
    </>
  );
}
