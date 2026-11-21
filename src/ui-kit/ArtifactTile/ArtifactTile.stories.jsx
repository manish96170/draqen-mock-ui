import { ArtifactTile } from './index.jsx';

export const TilesAndButton = () => (
  <div style={{ display: 'grid', gap: 8, maxWidth: 420 }}>
    <ArtifactTile href="/#/diagram/REVIEW-PACK" title="Review pack" hint="REVIEW-PACK.md" meta="3 KB" />
    <ArtifactTile href="/db/explorer/" title="Database explorer" status="unverified" hint="/db/explorer/" />
    <ArtifactTile href="/#/diagrams" title="Docs" variant="button" label="Open" />
  </div>
);
