import './styles.css';

const GLYPH = {
  gitlab: 'M12 21 3.2 14.2 5.3 7.4 7.6 13.1h8.8l2.3-5.7 2.1 6.8z',
  github: 'M12 3a9 9 0 0 0-2.8 17.5c.5.1.6-.2.6-.4v-1.6c-2.5.5-3-1.2-3-1.2-.4-1-1-1.3-1-1.3-.8-.6.1-.6.1-.6.9.1 1.4.9 1.4.9.8 1.4 2.1 1 2.6.8.1-.6.3-1 .6-1.2-2-.2-4.1-1-4.1-4.4 0-1 .4-1.800.9-2.400-.1-.2-.4-1.100.1-2.300 0 0 .8-.2 2.500.9a8.600 8.600 0 0 1 4.600 0c1.700-1.100 2.500-.9 2.500-.9.500 1.200.2 2.100.1 2.300.6.6.9 1.400.9 2.400 0 3.400-2.100 4.200-4.100 4.400.3.3.6.9.6 1.700v2.500c0 .2.2.5.6.4A9 9 0 0 0 12 3z',
  bitbucket: 'M4 4.500h16l-2 14a1 1 0 0 1-1 .9H7a1 1 0 0 1-1-.9zM9.500 9.500l1 5.500h3l1-5.500z',
};
const NAME = { gitlab: 'GitLab', github: 'GitHub', bitbucket: 'Bitbucket' };

/** Provider glyph (GitLab / GitHub / Bitbucket). Decorative unless `title` is set. */
export function ProviderIcon({ provider, size = 16, title }) {
  return (
    <svg className={`dq-prov dq-prov--${provider}`} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" role={title ? 'img' : undefined} aria-label={title ? NAME[provider] : undefined} aria-hidden={title ? undefined : true} focusable="false">
      <path d={GLYPH[provider] || GLYPH.github} fillRule="evenodd" />
    </svg>
  );
}
