import { Component } from 'react';
import { StatusScreen } from '../ui-kit/StatusScreen/index.jsx';
import { Button } from '../ui-kit/Button/index.jsx';
import { useToast } from '../ui-kit/Toast/index.jsx';
import { useT } from '../i18n/index.jsx';
import { useNavigate } from '../router/index.jsx';

export function NotFoundScreen() {
  const t = useT();
  const nav = useNavigate();
  return <StatusScreen code="404" icon="search" title={t('sys.404.title')} description={t('sys.404.desc')} actions={<Button variant="primary" onClick={() => nav('/')}>{t('sys.home')}</Button>} />;
}

export function ForbiddenScreen({ what }) {
  const t = useT();
  const toast = useToast();
  const nav = useNavigate();
  return (
    <StatusScreen code="403" icon="lock" title={t('sys.403.title')} description={what ? t('sys.403.desc', { what }) : t('sys.403.desc2')}
      actions={<><Button variant="primary" onClick={() => toast.push({ title: t('sys.403.sent'), kind: 'success' })}>{t('sys.403.request')}</Button><Button onClick={() => nav('/')}>{t('sys.home')}</Button></>} />
  );
}

export function BannedScreen() {
  const t = useT();
  return <StatusScreen tone="danger" icon="lock" title={t('sys.ban.title')} description={t('sys.ban.desc')} meta={t('sys.ban.ref', { id: 'ws_ban_7f3a1c' })} actions={<Button variant="primary" onClick={() => { window.location.href = 'mailto:support@draqen.example'; }}>{t('sys.ban.contact')}</Button>} />;
}

function Crash({ error, onReset }) {
  const t = useT();
  return <StatusScreen tone="danger" icon="warning" title={t('sys.err.title')} description={error.message} meta={t('sys.err.ref', { id: error.requestId || `req_${Math.random().toString(36).slice(2, 9)}` })} actions={<><Button variant="primary" onClick={() => window.location.reload()}>{t('sys.err.reload')}</Button><Button onClick={onReset}>{t('sys.err.retry')}</Button></>} />;
}

/** Catches render errors in the routed page; resets when `resetKey` (path) changes. */
export class ErrorBoundary extends Component {
  state = { error: null, key: this.props.resetKey };
  static getDerivedStateFromError(error) { return { error }; }
  static getDerivedStateFromProps(p, s) { return p.resetKey !== s.key ? { error: null, key: p.resetKey } : null; }
  render() { return this.state.error ? <Crash error={this.state.error} onReset={() => this.setState({ error: null })} /> : this.props.children; }
}
