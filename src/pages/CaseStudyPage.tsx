import { getCaseStudy } from '../data/caseStudies';
import { CaseSpecContent } from '../components/case/CaseSpecContent';

export interface CaseStudyPageProps {
  slug: string;
}

export function CaseStudyPage({ slug }: CaseStudyPageProps) {
  const study = getCaseStudy(slug);
  if (!study) return null;

  return (
    <article id="top" className="mx-auto max-w-[1060px] px-4 py-8 sm:px-8 sm:py-10 lg:py-14">
      <CaseSpecContent study={study} variant="page" />
    </article>
  );
}
