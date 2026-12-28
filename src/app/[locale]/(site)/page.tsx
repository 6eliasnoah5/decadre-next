import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { CONTACT_EMAIL, INSTAGRAM_URL } from "@/lib/site";
import { HOME_PATHS, localeAlternates, projectPaths } from "@/lib/i18n-meta";
import { projectMeta, VISIBLE_PROJECTS } from "@/lib/content";
import { HERO_PHOTOS } from "@/lib/photos";
import { getSections, type Section, type SectionKey } from "@/lib/sections";
import Gallery from "@/components/Gallery";
import MagneticLink from "@/components/motion/MagneticLink";
import HeroFrame from "@/components/motion/HeroFrame";
import ScrollShift from "@/components/motion/ScrollShift";
import PanelReveal from "@/components/motion/PanelReveal";
import MediaReveal from "@/components/motion/MediaReveal";
import ContactPhone from "@/components/ContactPhone";
import LoopVideo from "@/components/LoopVideo";
import HeroReveal from "@/components/motion/HeroReveal";
import TextReveal from "@/components/motion/TextReveal";
import { SiteHeaderBar, SiteFooter } from "@/components/site/SiteChrome";

// Startseite. Alle Texte aus messages/<locale>.json, Sektions-IDs je Sprache.
// Reihenfolge: Hero, [ 01 ] décadre (Bedeutung, Punkte, Person),
// projekte (Galerie, nur mit echten Projekten), kontakt. Fotos nur im
// Hero. Die Nummern kommen aus src/lib/sections.ts.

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
                <span><span className="hero__word">Form</span></span>
                <span><span className="hero__word">Frame</span></span>
                <span><span className="hero__word">Friction</span></span>
              </h1>
              <div className="hero__bar">
                <p className="hero__lead">{t("hero.lead")}</p>
                <div className="hero__caption">{t("hero.caption")}</div>
                <a className="hero__scroll" href={`#${decadre.id}`}>{t("hero.scroll")}</a>
              </div>
            </div>
            <HeroFrame
              label={t("hero.frameLabel")}
              hint={t("hero.frameHint")}
              next={t("hero.frameNext")}
              alts={HERO_PHOTOS.map((key) => t(`hero.photos.${key}`))}
            />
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

            {/* Wortbedeutung */}
            <div className="meaning">
              <p className="meaning__entry">
                <b lang="fr">{t("decadre.meaning.term")}</b>
                <span>{t("decadre.meaning.note")}</span>
              </p>
              <p className="meaning__text" data-focus="">{t("decadre.meaning.text")}</p>
            </div>

          </div>

          {/* Band in Tinte ueber die volle Breite: Wasser, darunter die Punkte */}
          <div className="band ink">
            {/* Ein Ausschnitt wandert beim Scrollen ueber das Wasser (ScrollShift) */}
            <div className="window">
              <div className="window__stage">
                <LoopVideo
                  variant="wide"
                  src="/video/wasser.mp4"
                  poster="/video/wasser.jpg"
                  label={t("video.water")}
                  play={t("video.play")}
                  pause={t("video.pause")}
                />
                <span className="window__corners" aria-hidden="true"><i /><i /><i /><i /></span>
              </div>
            </div>

            <div className="container">
              <dl className="points">
                {(t.raw("decadre.points") as { label: string; text: string }[]).map((p) => (
                  <div className="points__row" key={p.label}>
                    <dt>{p.label}</dt>
                    <dd data-split="">{p.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="container">
            <div className="person">
              <LoopVideo
                src="/video/elias.mp4"
                poster="/video/elias.jpg"
                label={t("decadre.person.videoLabel")}
                play={t("video.play")}
                pause={t("video.pause")}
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

        {/* ============ KONTAKT ============ */}
        <section className="section section--film ink" id={kontakt.id} aria-label={kontakt.label}>
          {/* Vorbeiziehender Wald als Hintergrund */}
          <LoopVideo
            variant="cover"
            src="/video/wald.mp4"
            poster="/video/wald.jpg"
            label={t("video.forest")}
            play={t("video.play")}
            pause={t("video.pause")}
          />
          <div className="container">
            {sectionHead(kontakt, <h2 className="section-title" data-split="">{t("contact.title")}</h2>)}

            <p className="contact__big">
              <MagneticLink href={`mailto:${CONTACT_EMAIL}`} split>{t("contact.big")}</MagneticLink>
            </p>

            <div className="contact__foot">
              <div>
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
              {/* Handy-Bildschirm mit Instagram und Mail; die Links links bleiben */}
              <ContactPhone
                locale={locale}
                email={CONTACT_EMAIL}
                instagram={INSTAGRAM_URL}
                texts={{
                  label: t("contact.phone.label"),
                  mail: t("contact.phone.mail"),
                  newMail: t("contact.phone.newMail"),
                  to: t("contact.phone.to"),
                  subject: t("contact.phone.subject"),
                  draft: t("contact.phone.draft"),
                  openMail: t("contact.phone.openMail"),
                  openInstagram: t("contact.phone.openInstagram"),
                  back: t("contact.phone.back"),
                }}
              />
            </div>
          </div>
        </section>

      </main>

      <ScrollShift />
      <HeroReveal />
      <TextReveal />
      <MediaReveal />
      <PanelReveal />
      <SiteFooter locale={locale} />
    </>
  );
}
