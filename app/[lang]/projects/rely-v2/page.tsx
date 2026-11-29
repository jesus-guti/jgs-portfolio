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
import { AnalyticsMock } from "../../../components/mocks/rely-v2/analytics-mock";
import { MockFigure } from "../../../components/mocks/rely-v2/mock-figure";
import { OverlaysMock } from "../../../components/mocks/rely-v2/overlays-mock";
import { PreviewerMock } from "../../../components/mocks/rely-v2/previewer-mock";
import { RecipeFlowMock } from "../../../components/mocks/rely-v2/recipe-flow-mock";
import { SiteHeader } from "../../../components/site-header";
import { localePath } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { requireLocale } from "@/lib/i18n/require-locale";

// Indexes into `rely.figures`. Index 0 (stations list) is not shown.
const RECIPE_FIGURE = 1;
const OVERLAYS_FIGURE = 2;
const ANALYTICS_FIGURE = 3;

// Which decision carries the recipe flow mock.
const RECIPE_DECISION = 1;

export default async function RelyCaseStudyPage({
  params,
}: PageProps<"/[lang]/projects/rely-v2">) {
  const locale = await requireLocale(params);
  const dict = await getDictionary(locale);
  const { rely, case: caseCopy, nav } = dict;

  const mocks = rely.mocks;

  return (
    <div className="mx-auto max-w-[1200px]">
      <SiteHeader locale={locale} nav={nav} />
      <article className="px-6 py-10 md:px-container-px">
        <CaseStudyBackLink href={localePath(locale)} label={nav.work} />
        <CaseStudyHeader
          externalHref="https://relyqa.com/"
          externalLabel="relyqa.com"
          origin={rely.origin}
          role={rely.role}
          split
          stack={rely.stack}
          status={caseCopy.production}
          thesis={rely.thesis}
          title="Rely"
          year="2025"
        />

        <MockFigure caption={rely.previewCaption} pauseLabel={mocks.motion.pause}>
          <PreviewerMock copy={mocks} label={rely.previewAlt} locale={locale} />
        </MockFigure>

        <CaseSectionLabel>{caseCopy.decisions}</CaseSectionLabel>
        <div className="flex flex-col gap-14">
          {rely.decisions.map((decision, index) => (
            <section key={decision.title}>
              <CaseRow
                aside={<CaseRowTitle index={index + 1} title={decision.title} />}
              >
                <CaseProse value={decision.content} />
              </CaseRow>
              {index === RECIPE_DECISION ? (
                <div className="mt-8">
                  <MockFigure
                    caption={rely.figures[RECIPE_FIGURE].caption}
                    pauseLabel={mocks.motion.pause}
                  >
                    <RecipeFlowMock
                      copy={mocks}
                      label={rely.figures[RECIPE_FIGURE].alt}
                    />
                  </MockFigure>
                </div>
              ) : null}
            </section>
          ))}
        </div>

        <CaseRow
          aside={<CaseRowTitle title={caseCopy.result} />}
          className="mt-16 border-t border-border-general pt-6"
        >
          <CaseProse value={rely.result} />
        </CaseRow>

        <CaseRow
          aside={<CaseRowTitle title={rely.leadership.title} />}
          className="mt-12"
        >
          <CaseProse value={rely.leadership.content} />
        </CaseRow>

        <div className="mt-16">
          <CaseSectionLabel>{caseCopy.proof}</CaseSectionLabel>
          <MockFigure caption={rely.figures[OVERLAYS_FIGURE].caption} pauseLabel={mocks.motion.pause}>
            <OverlaysMock
              copy={mocks}
              label={rely.figures[OVERLAYS_FIGURE].alt}
              locale={locale}
            />
          </MockFigure>
          <MockFigure caption={rely.figures[ANALYTICS_FIGURE].caption}>
            <AnalyticsMock
              copy={mocks}
              label={rely.figures[ANALYTICS_FIGURE].alt}
              locale={locale}
            />
          </MockFigure>
        </div>
      </article>
    </div>
  );
}
