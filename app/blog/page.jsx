import { fetchPostsPage } from '@/lib/api'
import BlogListing, { blogListingMetadata } from '@/components/BlogListing'

// Re-check WordPress for changes once every 24 hours (see lib/api.js).
export const revalidate = 86400

export async function generateMetadata() {
  return blogListingMetadata(1)
}

// Page 1 of the blog. Older posts continue at /blog/page/2/ and so on.
export default async function BlogPage() {
  const { posts, totalPages } = await fetchPostsPage(1)

  return <BlogListing posts={posts} page={1} totalPages={totalPages} />
}
