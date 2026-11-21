import { ArticleSuggestions } from './index.jsx';

const articles = [{ id: '1', title: 'Reset your password', summary: 'Use the login page link.', tags: ['password'] }, { id: '2', title: 'Export your data', summary: 'CSV and JSON.' }, { id: '3', title: 'Single sign-on setup' }];
export const Default = () => <ArticleSuggestions articles={articles} query="I forgot my password and cannot login" />;
export const NoMatch = () => <ArticleSuggestions articles={articles} query="zzz" />;
export const Loading = () => <ArticleSuggestions articles={articles} query="password" loading />;
