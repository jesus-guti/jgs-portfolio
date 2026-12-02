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
import { ExerciseFormMock } from "../../../components/mocks/loadzone/exercise-form";
import { InjuriesBodyMapMock } from "../../../components/mocks/loadzone/injuries-body-map";
import { MockFigure } from "../../../components/mocks/loadzone/mock-figure";
import { PlayerCheckInMock } from "../../../components/mocks/loadzone/player-check-in";
import { PrimerosPasosMock } from "../../../components/mocks/loadzone/primeros-pasos";
import { WellnessTableMock } from "../../../components/mocks/loadzone/wellness-table";
import { StreakCromoPhone } from "./streak-cromo-phone";
import { localePath } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { requireLocale } from "@/lib/i18n/require-locale";

export default async function LoadzoneCaseStudyPage({
  params,
}: PageProps<"/[lang]/projects/loadzone">) {
  const locale = await requireLocale(params);
  const dict = await getDictionary(locale);
  const { loadzone, case: caseCopy, nav } = dict;
  const { mocks } = loadzone;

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
          <div className="showcase">
            <StreakCromoPhone copy={loadzone.cromo} />
          </div>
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
          <MockFigure caption={mocks.wellness.caption} label={mocks.wellness.label}>
            <WellnessTableMock copy={mocks.wellness} />
          </MockFigure>
          <MockFigure caption={mocks.checkIn.caption} label={mocks.checkIn.label} variant="phone">
            <PlayerCheckInMock copy={mocks.checkIn} />
          </MockFigure>
          <MockFigure caption={mocks.exercise.caption} label={mocks.exercise.label}>
            <ExerciseFormMock copy={mocks.exercise} />
          </MockFigure>
          <MockFigure caption={mocks.injuries.caption} label={mocks.injuries.label}>
            <InjuriesBodyMapMock copy={mocks.injuries} />
          </MockFigure>
          <MockFigure caption={mocks.setup.caption} label={mocks.setup.label} variant="narrow">
            <PrimerosPasosMock copy={mocks.setup} />
          </MockFigure>
        </section>
      </article>
    </div>
  );
}
