import { MatrixTable } from '../../ui-kit/MatrixTable/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { usePersistentState } from '../../store/usePersistentState.js';

const COLS = [...SEEDS.adminConfig.roles, 'customer'].map((r) => ({ id: r, label: r }));

export function VisibilityMatrix({ statuses }) {
  const [hidden, setHidden] = usePersistentState('admin-workflows.hidden', () => Object.fromEntries(Object.entries(SEEDS.adminConfig.statusVisibility).flatMap(([s, rs]) => rs.map((r) => [`${s}:${r}`, true]))));
  return (
    <>
      <Banner tone="info">Ticked = hidden for that role. Issues already in a hidden status stay readable ("status hidden for your role"). Applies immediately.</Banner>
      <MatrixTable label="Status hidden per role" rows={statuses.map((s) => ({ id: s.id, label: s.name }))} cols={COLS} value={hidden} onToggle={(r, c, v) => setHidden({ ...hidden, [`${r}:${c}`]: v })} />
    </>
  );
}
