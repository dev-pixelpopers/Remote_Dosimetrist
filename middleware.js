import { NextResponse } from 'next/server'

// SEO: one URL per page. Every page lives at a URL ending in a slash
// (/about/, /blog/some-post/), matching the canonical tags and sitemap.xml, so
// /about permanently (301) redirects to /about/, keeping any query string.
// Files (anything with a dot: robots.txt, sitemap.xml, images), /api/ and
// Next.js internals are left alone by the matcher below.
export function middleware(request) {
  // A plain URL, not request.nextUrl: NextURL re-applies its own
  // trailing-slash formatting and would hand back /about again.
  const url = new URL(request.url)

  if (url.pathname.endsWith('/')) return NextResponse.next()

  url.pathname = `${url.pathname}/`
  return NextResponse.redirect(url, 301)
}

export const config = {
  matcher: [
    {
      source: '/((?!api/|_next/|.*\\.).*)',
      // Client-side navigation and prefetch requests already use the
      // slash URLs, so they skip the middleware entirely.
      missing: [
        { type: 'header', key: 'rsc' },
        { type: 'header', key: 'next-router-prefetch' },
      ],
    },
  ],
}
