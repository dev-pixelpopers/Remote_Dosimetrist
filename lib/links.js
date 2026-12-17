// Links typed into WordPress (ACF buttons) may be "/contact" or a full
// "https://remotedosimetrist.com/contact". Pages live at URLs ending in a slash
// (/contact/), so normalise internal links to that form; otherwise every click
// and every crawl goes through a 301 first. External links, mailto:, #anchors
// and files (anything with a dot in the last segment) are returned unchanged.
const SITE_HOSTS = new Set(['remotedosimetrist.com', 'www.remotedosimetrist.com'])

export function siteHref(url) {
  if (typeof url !== 'string' || url === '') return url

  let path = url
  const absolute = url.match(/^https?:\/\/([^/?#]+)(.*)$/i)
  if (absolute) {
    if (!SITE_HOSTS.has(absolute[1].toLowerCase())) return url
    path = absolute[2] || '/'
  }

  if (!path.startsWith('/') || path.startsWith('//')) return url

  const [, pathname, rest] = path.match(/^([^?#]*)(.*)$/)
  const last = pathname.split('/').pop()
  if (pathname.endsWith('/') || last.includes('.')) return pathname + rest

  return `${pathname}/${rest}`
}
