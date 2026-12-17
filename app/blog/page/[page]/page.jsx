import { notFound, permanentRedirect } from 'next/navigation'
import { fetchPostsPage } from '@/lib/api'
import BlogListing, { blogListingMetadata } from '@/components/BlogListing'

// Re-check WordPress for changes once every 24 hours (see lib/api.js).
export const revalidate = 86400

// /blog/page/2/ onwards; page 1 is /blog/ itself.
function parsePage(value) {
  return /^\d+$/.test(value) ? Number(value) : NaN
}

export async function generateStaticParams() {
  const first = await fetchPostsPage(1)
  return Array.from({ length: Math.max(0, first.totalPages - 1) }, (_, i) => ({
    page: String(i + 2),
  }))
}

export async function generateMetadata({ params }) {
  const { page } = await params
  return blogListingMetadata(parsePage(page))
}

export default async function BlogListingPage({ params }) {
  const { page: raw } = await params
  const page = parsePage(raw)

  if (page === 1) permanentRedirect('/blog/')
  if (!Number.isInteger(page) || page < 1) notFound()

  const result = await fetchPostsPage(page)
  if (!result || result.posts.length === 0) notFound()

  return <BlogListing posts={result.posts} page={page} totalPages={result.totalPages} />
}
