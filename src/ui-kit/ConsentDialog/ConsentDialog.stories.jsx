import { ConsentDialog } from './index.jsx';

export const Default = () => <ConsentDialog open title="Allow code access?" body="Allow Draqen to show code from acme/checkout to people who have access to it on GitLab? Code is read with each person's own account and is not stored." legal="Draqen processes repository content on your behalf. You stay responsible for the code host's terms." ack="I understand and I am allowed to enable this" confirmLabel="Allow code access" onConfirm={() => {}} onClose={() => {}} />;
