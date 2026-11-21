import { GuideStatus } from './index.jsx';

const S = ({ status }) => <GuideStatus status={status} model="claude-sonnet-5" at="2026-11-17T10:00:00Z" sha="a1b2c3d" onGenerate={() => {}}><p>Guide sections go here.</p></GuideStatus>;
export const States = () => <div style={{ display: 'grid', gap: 24 }}>{['none', 'running', 'ready', 'stale', 'failed_quota', 'failed_large', 'consent'].map((s) => <S key={s} status={s} />)}</div>;
