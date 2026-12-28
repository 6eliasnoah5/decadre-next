import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { CONTACT_EMAIL, INSTAGRAM_URL } from "@/lib/site";
import { HOME_PATHS, localeAlternates, projectPaths } from "@/lib/i18n-meta";
import { projectMeta, VISIBLE_PROJECTS } from "@/lib/content";
import { PHOTO_ROWS } from "@/lib/photos";
import { getSections, type Section, type SectionKey } from "@/lib/sections";
import Gallery from "@/components/Gallery";
import MagneticLink from "@/components/motion/MagneticLink";
import HeroFrame from "@/components/motion/HeroFrame";
import PanelReveal from "@/components/motion/PanelReveal";
import MediaReveal from "@/components/motion/MediaReveal";
import PhotoGroup from "@/components/PhotoGroup";
import LoopVideo from "@/components/LoopVideo";
import HeroReveal from "@/components/motion/HeroReveal";
import TextReveal from "@/components/motion/TextReveal";
import { SiteHeaderBar, SiteFooter } from "@/components/site/SiteChrome";

// Startseite. Alle Texte aus messages/<locale>.json, Sektions-IDs je Sprache.
// Reihenfolge: Hero, [ 01 ] décadre (Bedeutung, Punkte, Person),
// projekte (Galerie, nur mit echten Projekten), Fotos, kontakt. Die Nummern
// kommen aus src/lib/sections.ts.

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

  return (
    <>
      <SiteHeaderBar locale={locale} paths={HOME_PATHS} onHome />

      <main id="top">

        {/* ============ HERO ============ */}
        {/* Grosse Woerter, dahinter ein Foto, das sich ziehen und skalieren laesst (HeroFrame). */}
        <section className="hero" aria-label={t("hero.label")}>
          <div className="hero__stage">
            <div className="hero__overlay">
              <h1 className="hero__title">
                <span>Form</span>
                <span>Frame</span>
                <span>Friction</span>
              </h1>
              <div className="hero__bar">
                <p className="hero__lead">{t("hero.lead")}</p>
                <div className="hero__caption">{t("hero.caption")}</div>
                <a className="hero__scroll" href={`#${decadre.id}`}>{t("hero.scroll")}</a>
              </div>
            </div>
            <HeroFrame label={t("hero.frameLabel")} hint={t("hero.frameHint")}>
              {/* eslint-disable @next/next/no-img-element -- Fotos unveraendert ausliefern, bewusst ohne next/image */}
              <img className="frame__photo" src="/images/reiter.jpg" width={1088} height={721} alt="" fetchPriority="high" data-photo="" data-active="" />
              <img className="frame__photo" src="/images/wandbild.jpg" width={542} height={360} alt="" fetchPriority="low" data-photo="" />
              <img className="frame__photo" src="/images/stau.jpg" width={542} height={360} alt="" fetchPriority="low" data-photo="" />
              <img className="frame__photo" src="/images/mauer.jpg" width={542} height={360} alt="" fetchPriority="low" data-photo="" />
              {/* eslint-enable @next/next/no-img-element */}
            </HeroFrame>
          </div>
        </section>

        {/* ============ [ 01 ] DÉCADRE — Bedeutung, Ziel und Arbeitsweise, Person ============ */}
        <section className={projekte ? "section section--close-bottom" : "section"} id={decadre.id} aria-label={decadre.label}>
          <div className="container">
            {sectionHead(
              decadre,
              <h2 className="section-title section-title--stack">
                {(t.raw("decadre.title") as string[]).map((line) => (
                  <span key={line} data-split="">{line}</span>
                ))}
              </h2>,
            )}

            {/* Wortbedeutung, darunter ein Foto */}
            <div className="meaning">
              <div className="meaning__side">
                <p className="meaning__entry">
                  <b lang="fr">{t("decadre.meaning.term")}</b>
                  <span>{t("decadre.meaning.note")}</span>
                </p>
                {/* eslint-disable-next-line @next/next/no-img-element -- statisches Foto, bewusst ohne next/image */}
                <img className="meaning__photo" src="/images/gang.jpg" width={360} height={542} loading="lazy" alt={t("decadre.photoAlt")} data-frame-in="" />
              </div>
              <p className="meaning__text" data-split="">{t("decadre.meaning.text")}</p>
            </div>

            <dl className="points">
              {(t.raw("decadre.points") as { label: string; text: string }[]).map((p) => (
                <div className="points__row" key={p.label}>
                  <dt>{p.label}</dt>
                  <dd data-split="">{p.text}</dd>
                </div>
              ))}
            </dl>

            <div className="person">
              <LoopVideo
                src="/video/elias.mp4"
                poster="/video/elias.jpg"
                label={t("decadre.person.videoLabel")}
                play={t("decadre.person.play")}
                pause={t("decadre.person.pause")}
              />
              <div className="person__copy">
                <p className="person__lead" data-split="">{t("decadre.person.lead")}</p>
                <p data-split="">{t("decadre.person.text")}</p>
                {/* Ausfuehrlicher Text, klappt auch ohne JS auf */}
                <details className="about__more">
                  <summary data-cursor="fill">{t("decadre.more")}</summary>
                  {(t.raw("decadre.body") as string[]).map((p) => <p key={p.slice(0, 40)}>{p}</p>)}
                </details>
                <p className="work__note">{t("decadre.keywords")}</p>
              </div>
            </div>
          </div>
        </section>

        {/* ============ PROJEKTE — Galerie, entfaellt ohne echte Projekte ============ */}
        {projekte && (
          <section className="section section--close-top" id={projekte.id} aria-label={projekte.label}>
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

        {/* ============ FOTOS — ohne Nummer, dazwischen das Wasser ============ */}
        <section className="strip" aria-label={t("photos.label")}>
          <PhotoGroup photos={PHOTO_ROWS[0]} />
          <LoopVideo
            wide
            src="/video/wasser.mp4"
            poster="/video/wasser.jpg"
            label={t("photos.videoLabel")}
            play={t("decadre.person.play")}
            pause={t("decadre.person.pause")}
          />
          <PhotoGroup photos={PHOTO_ROWS[1]} />
        </section>

        {/* ============ KONTAKT ============ */}
        <section className="section section--signal" id={kontakt.id} aria-label={kontakt.label}>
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
      <MediaReveal />
      <PanelReveal />
      <SiteFooter locale={locale} />
    </>
  );
}
