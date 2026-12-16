import { notFound } from 'next/navigation'
import { fetchPostBySlug, fetchPostSlugs } from '@/lib/api'
import { canonicalFor } from '@/lib/metadata'
import PageHero from '@/components/PageHero'
import BlogDetailClient from '@/components/BlogDetailClient'

// Re-check WordPress for changes once every 24 hours (see lib/api.js).
export const revalidate = 86400

// Pre-render the latest posts at build time; any other post is rendered on its
// first visit and then cached for 24 hours like the rest of the site.
export async function generateStaticParams() {
  const slugs = await fetchPostSlugs()
  return slugs.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }) {
  const { slug } = await params
  const post = await fetchPostBySlug(slug)

  const title = post?.yoast_head_json?.title || post?.title?.rendered || 'Blog Post'
  const description =
    post?.yoast_head_json?.description ||
    post?.excerpt?.rendered?.replace(/<[^>]*>/g, '').slice(0, 160) ||
    ''

  return {
    title,
    description,
    alternates: {
      canonical: canonicalFor(`/blog/${slug}`),
    },
  }
}

export default async function BlogDetailPage({ params }) {
  const { slug } = await params
  const post = await fetchPostBySlug(slug)

  // A slug WordPress doesn't know is a real 404, not an empty page.
  if (!post) notFound()

  const heroTitle = post?.title?.rendered?.replace(/<[^>]*>/g, '') || 'Blog Post'

  return (
    <section className="ip-page-enter ip-grain bg-white">
      <PageHero
        title={heroTitle}
        breadcrumb="Blog"
      />

      <BlogDetailClient post={post} />
    </section>
  )
}
