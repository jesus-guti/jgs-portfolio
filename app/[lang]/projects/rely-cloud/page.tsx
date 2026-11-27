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
import { RelyCloudDataGrid } from "../../../components/mocks/rely-cloud/data-grid";
import { RelyCloudLabeller } from "../../../components/mocks/rely-cloud/labeller";
import { MockFigure } from "../../../components/mocks/rely-cloud/mock-frame";
import { RelyCloudModelsTable } from "../../../components/mocks/rely-cloud/models-table";
import { RelyCloudTraining } from "../../../components/mocks/rely-cloud/training";
import { SiteHeader } from "../../../components/site-header";
import { localePath } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { requireLocale } from "@/lib/i18n/require-locale";

export default async function RelyCloudCaseStudyPage({
  params,
}: PageProps<"/[lang]/projects/rely-cloud">) {
  const locale = await requireLocale(params);
  const dict = await getDictionary(locale);
  const { relyCloudCase: cloud, case: caseCopy, nav } = dict;

  return (
    <div className="mx-auto max-w-[1200px]">
      <SiteHeader locale={locale} nav={nav} />
      <article className="px-6 py-10 md:px-container-px">
        <CaseStudyBackLink href={localePath(locale)} label={nav.work} />
        <CaseStudyHeader
          origin={cloud.origin}
          role={cloud.role}
          split
          stack={cloud.stack}
          status={caseCopy.production}
          thesis={cloud.thesis}
          title="Rely Cloud"
          year="2023"
        />

        <MockFigure caption={cloud.previewCaption}>
          <RelyCloudDataGrid copy={cloud} locale={locale} />
        </MockFigure>

        <CaseSectionLabel>{caseCopy.decisions}</CaseSectionLabel>
        <div className="flex flex-col gap-14">
          {cloud.decisions.map((decision, index) => (
            <CaseRow
              aside={<CaseRowTitle index={index + 1} title={decision.title} />}
              key={decision.title}
            >
              <CaseProse value={decision.content} />
            </CaseRow>
          ))}
        </div>

        <CaseRow
          aside={<CaseRowTitle title={caseCopy.result} />}
          className="mb-16 mt-16 border-t border-border-general pt-6"
        >
          <CaseProse value={cloud.result} />
        </CaseRow>

        <section>
          <CaseSectionLabel>{caseCopy.proof}</CaseSectionLabel>
          <MockFigure caption={cloud.mocks.models.caption}>
            <RelyCloudModelsTable copy={cloud.mocks} locale={locale} />
          </MockFigure>
          <MockFigure caption={cloud.mocks.training.caption}>
            <RelyCloudTraining copy={cloud.mocks.training} locale={locale} />
          </MockFigure>
          <MockFigure caption={cloud.mocks.labeller.caption}>
            <RelyCloudLabeller copy={cloud.mocks.labeller} />
          </MockFigure>
        </section>
      </article>
    </div>
  );
}
