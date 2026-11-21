import { StatusScreen } from '../../ui-kit/StatusScreen/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { useT } from '../../i18n/index.jsx';

export default function Forbidden() {
  const t = useT();
  const toast = useToast();
  return <StatusScreen code="403" icon="lock" title={t('sys.403.title')} description={t('sys.403.desc2')} meta={t('sys.403.admin', { name: 'Ada Admin' })} actions={<Button variant="primary" onClick={() => toast.push({ title: t('sys.403.sent'), kind: 'success' })}>{t('sys.403.request')}</Button>} />;
}
