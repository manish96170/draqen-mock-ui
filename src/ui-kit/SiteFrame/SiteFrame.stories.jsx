import { SiteFrame, SeoPreview } from './index.jsx';

export const Desktop = () => <SiteFrame url="https://help.acme.test" brand="Acme Help" nav={<a href="#x">Contact</a>} search={<input aria-label="Search" placeholder="Search articles" />} footer="© Acme">Content</SiteFrame>;
export const Mobile = () => <SiteFrame device="mobile" url="https://help.acme.test" brand="Acme Help">Content</SiteFrame>;
export const Seo = () => <SeoPreview title="Reset your password | Acme Help" url="help.acme.test › articles › reset-password" description="Use the login page link to reset your password in two minutes." />;
export const SeoMissingDescription = () => <SeoPreview title="A very long title that will be clipped by the search engine after sixty characters" url="help.acme.test" />;
