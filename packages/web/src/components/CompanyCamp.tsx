import type { ViewState } from '@lotg/protocol';

import { TeacherFace } from '../art/AcademyArt';
import { COMPANY, companyLesson } from '../ui/academy';
import { Icon } from './shared';

/**
 * A Companhia acampada, à parte do exército: quantos estão de pé e, quando não cabem todos, quantos têm
 * lugar na formação de agora. Aparece uma vez só no Exército: no Cerco em curso, dentro do painel dele.
 */
export function CompanyCamp({ academy }: { academy: ViewState['academy'] }) {
  const company = academy?.company;
  if (academy === undefined || company?.hired !== true) {
    return null;
  }
  return (
    <section class="company-camp" aria-labelledby="company-camp-title" data-testid="company-camp">
      <TeacherFace lesson={COMPANY} />
      <div>
        <h3 id="company-camp-title">{companyLesson(academy).label}</h3>
        <p>{company.text}</p>
        {company.notice === null ? null : (
          <p class="company-fit">
            <Icon name="info" /> {company.notice}
          </p>
        )}
      </div>
    </section>
  );
}
