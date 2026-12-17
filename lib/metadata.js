// Every URL on the site ends in a slash (trailingSlash: true in
// next.config.mjs, which 301-redirects /about to /about/), so canonicals do too.
export function canonicalFor(path) {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://remotedosimetrist.com';
  const cleanBase = base.replace(/\/$/, '');
  if (!path || path === '/') return cleanBase + '/';
  const withLead = path.startsWith('/') ? path : `/${path}`;
  return cleanBase + (withLead.endsWith('/') ? withLead : `${withLead}/`);
}

export default canonicalFor;
