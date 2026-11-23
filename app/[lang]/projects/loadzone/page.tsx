import {
  CaseStudyBackLink,
  CaseStudyHeader,
} from "../../../components/case-study-header";
import {
  CaseProse,
  CaseRow,
  CaseRowTitle,
  CaseSectionLabel,
} from "../../../components/case-study-layout";
import { SiteHeader } from "../../../components/site-header";
import {
  CaseStudyFigure,
  CaseStudyPhoneFigure,
} from "./case-study-figure";
import { StreakCromoPhone } from "./streak-cromo-phone";
import { localePath } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { requireLocale } from "@/lib/i18n/require-locale";

// Same order as `loadzone.figures` in the dictionaries.
const images = [
  { src: "/projects/loadzone/staff-wellness-shell.png", width: 1024, height: 600 },
  { src: "/projects/loadzone/staff-wellness-table.png", width: 1024, height: 312 },
  { src: "/projects/loadzone/player-check-in-form.png", width: 577, height: 1024, phone: true },
  { src: "/projects/loadzone/staff-exercise-form.png", width: 1024, height: 987 },
  { src: "/projects/loadzone/staff-injuries.png", width: 1024, height: 967 },
  { src: "/projects/loadzone/staff-primeros-pasos.png", width: 772, height: 1024, narrow: true },
] as const;

export default async function LoadzoneCaseStudyPage({
  params,
}: PageProps<"/[lang]/projects/loadzone">) {
  const locale = await requireLocale(params);
  const dict = await getDictionary(locale);
  const { loadzone, case: caseCopy, nav } = dict;

  return (
    <div className="mx-auto max-w-[1200px]">
      <SiteHeader locale={locale} nav={nav} />
      <article className="px-6 py-10 md:px-container-px">
        <CaseStudyBackLink href={localePath(locale)} label={nav.work} />
        <CaseStudyHeader
          origin={loadzone.origin}
          role={loadzone.role}
          split
          stack={loadzone.stack}
          status={caseCopy.production}
          thesis={loadzone.thesis}
          title="Loadzone"
          year={loadzone.year}
        />

        <figure className="mb-8">
          <StreakCromoPhone copy={loadzone.cromo} />
          <figcaption className="mt-3 text-center text-caption text-text-weak">
            {loadzone.cromoCaption}
          </figcaption>
        </figure>

        <CaseSectionLabel>{caseCopy.decisions}</CaseSectionLabel>
        <div className="flex flex-col gap-14">
          {loadzone.decisions.map((decision, index) => (
            <CaseRow
              aside={<CaseRowTitle index={index + 1} title={decision.title} />}
              key={decision.title}
            >
              <CaseProse value={decision.content} />
            </CaseRow>
          ))}
        </div>

        <CaseRow
          aside={<CaseRowTitle title={caseCopy.context} />}
          className="mb-16 mt-16 border-t border-border-general pt-6"
        >
          <CaseProse value={loadzone.context} />
        </CaseRow>

        <section>
          <CaseSectionLabel>{caseCopy.proof}</CaseSectionLabel>
          {images.map((image, index) => {
            const { alt, caption } = loadzone.figures[index];
            return "phone" in image ? (
              <CaseStudyPhoneFigure
                alt={alt}
                caption={caption}
                height={image.height}
                key={image.src}
                src={image.src}
                width={image.width}
              />
            ) : (
              <CaseStudyFigure
                alt={alt}
                caption={caption}
                height={image.height}
                key={image.src}
                maxWidthClassName={"narrow" in image ? "max-w-[16rem]" : undefined}
                src={image.src}
                width={image.width}
              />
            );
          })}
        </section>
      </article>
    </div>
  );
}
