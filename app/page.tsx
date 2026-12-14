import { RaicesVivasBespokeHome } from "@/components/brand-home";
import { SiteFooter } from "@/components/site-footer";
import { BRAND_META, BRAND_PRODUCTS } from "@/lib/brand-data";

export const dynamic = "force-static";

export default function HomePage() {
  return (
    <RaicesVivasBespokeHome
      meta={BRAND_META}
      products={BRAND_PRODUCTS}
      footer={<SiteFooter meta={BRAND_META} />}
    />
  );
}
