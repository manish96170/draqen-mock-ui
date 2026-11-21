import { PreviewLinks } from './index.jsx';

const links = [{ url: 'https://pr-1.preview.acme.test', label: 'Storybook' }, { url: 'https://staging.acme.test', label: 'Staging' }, { url: 'http://insecure.test', label: 'Dropped (not https)' }];
export const Default = () => <PreviewLinks links={links} />;
export const ListRowCompact = () => <PreviewLinks links={links} max={1} compact />;
