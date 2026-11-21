import { AccountStatusRow } from './index.jsx';

export const States = () => (
  <div>
    <AccountStatusRow provider="github" providerName="GitHub" person="Noor" status="active" handle="noor-dev" canEdit onConnect={() => {}} onDisconnect={() => {}} />
    <AccountStatusRow provider="gitlab" providerName="GitLab" person="Noor" status="needs_reauth" handle="noor" canEdit onConnect={() => {}} onDisconnect={() => {}} />
    <AccountStatusRow provider="bitbucket" providerName="Bitbucket" person="Noor" status="none" canEdit onConnect={() => {}} onDisconnect={() => {}} />
    <AccountStatusRow provider="github" providerName="GitHub" person="Priya" status="active" handle="priya-dev" />
  </div>
);
