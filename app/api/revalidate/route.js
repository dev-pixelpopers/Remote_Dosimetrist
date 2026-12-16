import { timingSafeEqual } from 'node:crypto'
import { revalidateTag } from 'next/cache'
import { WP_TAG_ALL, WP_TAG_POSTS, wpPageTag, wpPostTag } from '@/lib/api'

// Called by WordPress (wordpress/remote-dosimetrist-revalidate.php) whenever a
// page or post is saved, trashed or deleted, so the change goes live right away
// instead of waiting for the 24-hour check.
//
//   POST /api/revalidate
//   Header: x-revalidate-secret: <REVALIDATE_SECRET>
//   Body:   { "type": "page" | "post", "slug": "about-us" }
//           { "type": "all" }   refreshes every WordPress-backed page
//
// The pages are rebuilt on their next visit with fresh WordPress data.

export const dynamic = 'force-dynamic'

function secretMatches(given) {
  const expected = process.env.REVALIDATE_SECRET
  if (!expected || typeof given !== 'string') return false

  const a = Buffer.from(given)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}

export async function POST(req) {
  if (!process.env.REVALIDATE_SECRET) {
    return Response.json(
      { revalidated: false, message: 'REVALIDATE_SECRET is not set on the server' },
      { status: 500 }
    )
  }

  if (!secretMatches(req.headers.get('x-revalidate-secret'))) {
    return Response.json({ revalidated: false, message: 'Invalid secret' }, { status: 401 })
  }

  let body = {}
  try {
    body = await req.json()
  } catch {
    // No or invalid JSON body: fall through to a full refresh.
  }

  const type = typeof body.type === 'string' ? body.type : 'all'
  const slug = typeof body.slug === 'string' ? body.slug.trim() : ''

  let tags
  if (type === 'page' && slug) {
    tags = [wpPageTag(slug)]
  } else if (type === 'post') {
    // The blog list, the blog post pages and the sitemap all read posts.
    tags = slug ? [WP_TAG_POSTS, wpPostTag(slug)] : [WP_TAG_POSTS]
  } else {
    tags = [WP_TAG_ALL]
  }

  for (const tag of tags) revalidateTag(tag)

  return Response.json({ revalidated: true, tags, now: Date.now() })
}
