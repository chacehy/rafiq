import { Screen, EmptyState } from '../../../src/components/ui';
import { t } from '../../../src/i18n';

export default function Placeholder() {
  return (
    <Screen>
      <EmptyState title={t('tabs.explorer')} subtitle={t('common.comingSoon')} />
    </Screen>
  );
}
