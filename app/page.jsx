import HomeClient from '@/components/HomeClient'
import { fetchPageBySlug } from "@/lib/api";
import { canonicalFor } from '@/lib/metadata'

// Re-check WordPress for changes once every 24 hours (see lib/api.js).
export const revalidate = 86400

const getHomeData = async () => {
  return await fetchPageBySlug("home");
};

export async function generateMetadata() {
  const data = await getHomeData();

  return {
    title: data?.yoast_head_json?.title,
    description: data?.yoast_head_json?.description,
    alternates: {
      canonical: canonicalFor('/'),
    },
  };
}

export default async function HomePage() {
  const data = await getHomeData();
  return <HomeClient bannerData={data} />;
}
