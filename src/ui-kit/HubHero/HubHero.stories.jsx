import { HubHero } from './index.jsx';
import { StatTile } from '../StatTile/index.jsx';

export const Basic = () => (
  <HubHero eyebrow="Review hub" title="Draqen" summary="Everything we created, one click away." aside={<strong>3 of 40 reviewed</strong>}>
    <StatTile label="Routes" value="97" /><StatTile label="Tables" value="360" />
  </HubHero>
);
