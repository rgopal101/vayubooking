import { useEffect, useState, useMemo } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import ListingPage, { ListingItem, ListingCategory } from "@/components/ListingPage";
import { offer_categories, offers as offers_Api } from "@/api/Index";
const PAGE_SIZE = 8;

export default function OfferListing() {
  const { categorySlug } = useParams<{ categorySlug?: string }>();
  const [searchParams] = useSearchParams();
  const queryCat = categorySlug || searchParams.get("category") || "";

  const [allOffers, setAllOffers] = useState<any[]>([]);
  const [categories, setCategories] = useState<ListingCategory[]>([]);
  const [recentItems, setRecentItems] = useState<ListingItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<{ name: string; slug: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  useEffect(() => {
  const fetchData = async () => {
    setLoading(true);
    setNotFound(false);
    setPage(1);

    try {
      const catRes = await fetch(
        `${offer_categories}?fields=id,name,slug&sort=name&order=asc`
      );
      const catJson = await catRes.json();
      const cats = catJson?.data ?? [];

      // ✅ 2. Find active category
      let activeCat: any = null;

      if (queryCat) {
        activeCat = cats.find((c: any) => c.slug === queryCat) ?? null;

        if (!activeCat) {
          setNotFound(true);
          setLoading(false);
          return;
        }
      }

      setActiveCategory(
        activeCat ? { name: activeCat.name, slug: activeCat.slug } : null
      );

      let offerUrl = `${offers_Api}?status=active&fields=id,name,slug,image,short_description,created_at,category_id&sort=created_at&order=desc`;

      if (activeCat) {
        offerUrl += `&category_id=${activeCat.id}`;
      }

      const offerRes = await fetch(offerUrl);
      const offerJson = await offerRes.json();
      const offers = offerJson?.data ?? [];

      setAllOffers(offers);

      // ✅ 4. All offers (for category count)
      const allRes = await fetch(
        `${offers_Api}?status=active&fields=id,category_id`
      );
      const allJson = await allRes.json();
      const all = allJson?.data ?? [];

      // ✅ 5. Category counts
      const catCounts = cats.map((c: any) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        count: all.filter((o: any) => o.category_id === c.id).length,
      }));

      setCategories(catCounts);

      // ✅ 6. Recent items
      const recent = offers.slice(0, 5);

      setRecentItems(
        recent.map((o: any) => ({
          id: o.id,
          title: o.name,
          slug: o.slug,
          image: o.image,
          date: o.created_at,
          excerpt: o.short_description,
        }))
      );
    } catch (err) {
      console.error(err);
      setNotFound(true);
    }

    setLoading(false);
  };

  fetchData();
}, [queryCat]);

  const filtered = useMemo(() => {
    if (!search.trim()) return allOffers;
    const q = search.toLowerCase();
    return allOffers.filter((o) => o.name.toLowerCase().includes(q) || (o.short_description ?? "").toLowerCase().includes(q));
  }, [allOffers, search]);

  const totalCount = filtered.length;
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const items: ListingItem[] = paged.map((o) => ({
    id: o.id,
    title: o.name,
    slug: o.slug,
    image: o.image,
    excerpt: o.short_description,
    date: o.created_at,
  }));

  return (
    <ListingPage
      type="offer"
      items={items}
      categories={categories}
      recentItems={recentItems}
      totalCount={totalCount}
      activeCategory={activeCategory}
      page={page}
      pageSize={PAGE_SIZE}
      onPageChange={setPage}
      searchQuery={search}
      onSearchChange={(q) => { setSearch(q); setPage(1); }}
      metaTitle={activeCategory ? `${activeCategory.name} Offers | Vayubooking` : "Offers | Vayubooking"}
      loading={loading}
      notFound={notFound}
    />
  );
}
