import { RaicesVivasBespokeHome } from "@/components/brand-home";
import { SiteFooter } from "@/components/site-footer";
import { BRAND_META, BRAND_PRODUCTS } from "@/lib/brand-data";
import { loadLiveCatalog } from "@/lib/gato-catalog";

export const revalidate = 60;

export default async function HomePage() {
  const { meta, products } = await loadLiveCatalog({
    subdomain: "raicesvivasbykim",
    fallbackMeta: BRAND_META,
    fallbackProducts: BRAND_PRODUCTS,
    priceMultiplier: 100,
  });
  return (
    <RaicesVivasBespokeHome
      meta={meta}
      products={products}
      footer={<SiteFooter meta={meta} />}
    />
  );
}
