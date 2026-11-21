import { useState } from 'react';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { DiffView } from '../../ui-kit/DiffView/index.jsx';
import { DraftPublishBar } from '../../ui-kit/DraftPublishBar/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import './styles.css';
import { useKitLabels } from '../../ui-kit/_core/labels.jsx';

/**
 * Draft/publish matrix editor: toolbar + matrix body + sticky DraftPublishBar + diff review dialog.
 * @param {{title:string, description?:string, toolbar?:any, children:any, dirty:boolean, changes:number, before?:string, after?:string, onPublish:()=>void, onDiscard:()=>void, readOnlyReason?:string}} props
 */
export function MatrixEditorPage({ title, description, toolbar, children, dirty, changes, before = '', after = '', onPublish, onDiscard, readOnlyReason }) {
  const L = useKitLabels();
  const [review, setReview] = useState(false);
  return (
    <div className="dq-mp">
      <header><h1 className="dq-mp__title">{title}</h1>{description && <p className="dq-mp__desc">{description}</p>}</header>
      {readOnlyReason && <Banner tone="warning">{readOnlyReason}</Banner>}
      {toolbar && <div className="dq-mp__toolbar">{toolbar}</div>}
      <div className="dq-mp__body">{children}</div>
      <DraftPublishBar dirty={dirty} changes={changes} onDiscard={onDiscard} onPublish={onPublish} onReview={() => setReview(true)} />
      <Dialog open={review} onClose={() => setReview(false)} title={L.review_changes} size="lg" footer={<Button onClick={() => setReview(false)}>{L.close}</Button>}>
        <DiffView before={before} after={after} />
      </Dialog>
    </div>
  );
}
