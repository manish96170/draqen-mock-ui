import { Dialog } from '../Dialog/index.jsx';
import { SharePanel } from '../SharePanel/index.jsx';
import { Button } from '../Button/index.jsx';
import { EntitlementLock } from '../EntitlementLock/index.jsx';
import { useCapabilities } from '../_core/layers.jsx';

/**
 * Share dialog: SharePanel in a Dialog. `extra` renders below (e.g. schedule form). Share links need the Pro plan (shown as a lock otherwise).
 * @param {{open:boolean, onClose:()=>void, item:{name:string,grants:any[],link?:any}, targets:any, onSave:(patch:any)=>void, readOnly?:boolean, title?:string, extra?:any}} props
 */
export function ShareDialog({ open, onClose, item, targets, onSave, readOnly, title = 'Share', extra }) {
  const canLink = useCapabilities().entitled('dashboards');
  return (
    <Dialog open={open} onClose={onClose} title={`${title}: ${item.name}`} size="lg" footer={<Button variant="primary" onClick={onClose}>Done</Button>}>
      <SharePanel grants={item.grants} targets={targets} readOnly={readOnly} onChange={(grants) => onSave({ grants })} canLink={canLink}
        lockedNote={<EntitlementLock feature="dashboards" plan="Pro"><span /></EntitlementLock>} link={item.link}
        onLink={(l) => onSave({ link: { ...l, url: `https://draqen.test/s/${Math.random().toString(36).slice(2, 12)}` } })} onRevoke={() => onSave({ link: null })} />
      {extra}
    </Dialog>
  );
}
