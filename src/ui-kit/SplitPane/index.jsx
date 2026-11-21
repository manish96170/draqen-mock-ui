import './styles.css';
import { useKitLabels } from '../_core/labels.jsx';

/**
 * Main content + sticky side pane (e.g. live preview). Stacks below 1100px.
 * @param {{children:any, side:any, sideWidth?:number, sideLabel?:string}} props
 */
export function SplitPane({ children, side, sideWidth = 340, sideLabel }) {
  const L = useKitLabels();
  sideLabel ??= L.preview;
  return (
    <div className="dq-split" style={{ '--dq-split-side': `${sideWidth}px` }}>
      <div className="dq-split__main">{children}</div>
      <aside className="dq-split__side" aria-label={sideLabel}>{side}</aside>
    </div>
  );
}
