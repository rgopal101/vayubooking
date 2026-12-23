import { useEffect, useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import ListingPage, { ListingItem, ListingCategory } from "@/components/ListingPage";
import { blog_categories,blogs as blog_APi } from "@/api/Index";

const PAGE_SIZE = 8;

export default function BlogListing() {
  const { categorySlug } = useParams<{ categorySlug?: string }>();
  const queryCat = categorySlug || "";

  const [allBlogs, setAllBlogs] = useState<any[]>([]);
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
      // ✅ 1. Categories (same as select id,name,slug)
      const catRes = await fetch(
        `${blog_categories}?fields=id,name,slug&sort=name&order=asc`
      );
      const catJson = await catRes.json();
      const cats = catJson?.data ?? [];

      // ✅ 2. Validate category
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

      let blogUrl = `${blog_APi}?status=published,active&fields=id,title,slug,featured_image,short_description,created_at,category_id&sort=created_at&order=desc`;

      if (activeCat) {
        blogUrl += `&category_id=${activeCat.id}`;
      }

      const blogRes = await fetch(blogUrl);
      const blogJson = await blogRes.json();
      const blogs = blogJson?.data ?? [];

      setAllBlogs(blogs);

      // ✅ 4. All blogs (for category counts)
      const allRes = await fetch(
        `${blog_APi}?status=published,active&fields=id,category_id`
      );
      const allJson = await allRes.json();
      const all = allJson?.data ?? [];

      setCategories(
        cats.map((c: any) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          count: all.filter((b: any) => b.category_id === c.id).length,
        }))
      );

      // ✅ 5. Recent blogs (same logic as before)
      const recentBlogs = blogs.slice(0, 5);

      setRecentItems(
        recentBlogs.map((b: any) => ({
          id: b.id,
          title: b.title,
          slug: b.slug,
          image: b.featured_image,
          date: b.created_at,
          excerpt: b.short_description,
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

  // Client-side search filter
  const filtered = useMemo(() => {
    if (!search.trim()) return allBlogs;
    const q = search.toLowerCase();
    return allBlogs.filter((b) => b.title.toLowerCase().includes(q) || (b.short_description ?? "").toLowerCase().includes(q));
  }, [allBlogs, search]);

  const totalCount = filtered.length;
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const items: ListingItem[] = paged.map((b) => ({
    id: b.id,
    title: b.title,
    slug: b.slug,
    image: b.featured_image,
    excerpt: b.short_description,
    date: b.created_at,
  }));

  return (
    <ListingPage
      type="blog"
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
      metaTitle={activeCategory ? `${activeCategory.name} Blog | Vayubooking` : "Blog | Vayubooking"}
      loading={loading}
      notFound={notFound}
    />
  );
}
