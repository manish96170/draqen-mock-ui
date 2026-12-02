import { describe, it, expect } from 'vitest';
import { htmlToMarkdown, branchName, slug, issueMarkdown, everythingMarkdown, titleLink, issueUrl } from './copyText.js';

const issue = { key: 'ENG-12', title: 'Fix <checkout> flow: retry!', description: '<p>Steps <strong>here</strong></p><p>Then <code>run</code></p>', priority: 2, estimate: 3, dueDate: '2026-12-20', resolution: 'Done via change.' };
describe('copy text', () => {
  it('converts the description HTML to Markdown', () => expect(htmlToMarkdown(issue.description)).toBe('Steps **here**\n\nThen `run`'));
  it('slugs titles and builds a branch name from the member and key', () => {
    expect(slug('Fix <checkout> flow: retry!')).toBe('fix-checkout-flow-retry');
    expect(branchName(issue, { name: 'Ada Lovelace' })).toBe('ada/eng-12-fix-checkout-flow-retry');
    expect(branchName(issue, null)).toMatch(/^user\/eng-12-/);
  });
  it('copy title as link has a plain Markdown form and an HTML anchor', () => {
    const l = titleLink(issue, 'https://x.test/issue/ENG-12');
    expect(l.text).toBe('[ENG-12 Fix <checkout> flow: retry!](https://x.test/issue/ENG-12)'); expect(l.html).toContain('<a href="https://x.test/issue/ENG-12">ENG-12 Fix &lt;checkout> flow');
    expect(issueUrl(issue, 'https://x.test/')).toBe('https://x.test/#/issue/ENG-12');
  });
  it('issue as Markdown has heading, URL, property list and description', () => {
    const md = issueMarkdown(issue, 'https://x/ENG-12', { status: 'In Progress', labels: ['bug', 'ux'], assignee: 'Ada Lovelace' });
    expect(md.split('\n')[0]).toBe('# ENG-12 Fix <checkout> flow: retry!');
    expect(md).toContain('- Status: In Progress'); expect(md).toContain('- Labels: bug, ux'); expect(md).toContain('- Due: 2026-12-20'); expect(md).toContain('Steps **here**');
  });
  it('everything includes comments oldest first and hides internal ones without permission', () => {
    const comments = [{ authorId: 'a', createdAt: '2026-02-02', body: '<p>second</p>' }, { authorId: 'a', createdAt: '2026-01-01', body: '<p>first</p>' }, { authorId: 'a', createdAt: '2026-01-05', body: '<p>secret</p>', internal: true }];
    const extra = { comments, subIssues: [{ key: 'ENG-13', title: 'Child', status: 'Todo' }], relations: [{ label: 'Blocks', key: 'ENG-9' }], who: () => 'Ada' };
    const out = everythingMarkdown(issue, 'u', {}, extra);
    expect(out.indexOf('first')).toBeLessThan(out.indexOf('second')); expect(out).not.toContain('secret');
    expect(out).toContain('- ENG-13 Child (Todo)'); expect(out).toContain('- Blocks ENG-9'); expect(out).toContain('## Resolution');
    expect(everythingMarkdown(issue, 'u', {}, { ...extra, canInternal: true })).toContain('[internal]');
  });
});
