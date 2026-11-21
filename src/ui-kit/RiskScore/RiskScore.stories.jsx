import { RiskScore } from './index.jsx';

const areas = [{ area: 'src/billing/', level: 'Typical', explanation: 'Application code with test coverage.' }, { area: 'src/ledger/', level: 'Very high', explanation: 'Touches money movement; tests cover the happy path only.' }, { area: 'src/tenants/', level: 'High', explanation: 'Cross-tenant data path.' }];
export const Levels = () => ['Low', 'Typical', 'High', 'Very high'].map((l, i) => <div key={l} style={{ marginBottom: 8 }}><RiskScore compact score={10 + i * 25} level={l} /></div>);
export const WithAreas = () => <RiskScore score={91} level="Very high" areas={areas} reporter="draqen" updatedAt="2026-11-17T10:00:00Z" />;
export const Stale = () => <RiskScore score={68} level="High" areas={areas} reporter="ci-bot" stale staleSha="a1b2c3d" />;
