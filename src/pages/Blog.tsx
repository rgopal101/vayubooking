import { useEffect, useState, useMemo, useCallback } from "react";
import { useSearchParams, useParams, Link } from "react-router-dom";
import Seo from "@/components/Seo";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Calendar, ArrowRight, Search, Clock, ChevronLeft, ChevronRight,
  FileX, Flame, BookOpen, User,
} from "lucide-react";
import { format,isValid } from "date-fns";
import { stripHtml } from "@/lib/htmlUtils";
import { blog_categories,blogs as blog_Api } from "@/api/Index";

const PAGE_SIZE = 9;

type Blog = {
  id: string;
  title: string;
  slug: string;
  featured_image: string | null;
  short_description: string | null;
  created_at: string;
  category_id: string | null;
  added_by: string | null;
  is_featured: boolean;
};

type Category = { id: string; name: string; slug: string; count: number };
type RecentPost = { id: string; title: string; slug: string; featured_image: string | null; created_at: string };

export default function BlogPage() {
  const { categorySlug } = useParams<{ categorySlug?: string }>();
  const queryCat = categorySlug || "";

  const [categories, setCategories] = useState<Category[]>([]);
  const [totalBlogs, setTotalBlogs] = useState(0);
  const [recentPosts, setRecentPosts] = useState<RecentPost[]>([]);
  const [featuredPost, setFeaturedPost] = useState<Blog | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [blogs, setBlogs] = useState<Blog[]>([]);
const [pagination, setPagination] = useState({
  currentPage: 1,
  totalPages: 1,
  total: 0,
  limit: 9,
});

const formatDate = (dateString?: string | null) => {
  if (!dateString) return "";

  const date = new Date(dateString);

  if (!isValid(date)) return "";

  return format(date, "MMM dd, yyyy");
};
useEffect(() => {
  if (page !== 1) {
    setPage(1);
  }
}, [queryCat]);

useEffect(() => {
   let cancelled = false;
  const fetchData = async () => {
    setLoading(true);

    try {
      // Categories first
      const catRes = await fetch(
        `${blog_categories}?orderBy=name&order=asc`
      ).then((r) => r.json());
      const cats = catRes.data ?? [];

      const activeCategory = cats.find(
        (c: any) => c.slug === queryCat
      );

      const activeCatId = activeCategory?.id || "";

      const [blogRes, recentRes] = await Promise.all([
        // Paginated blogs for display
        fetch(
          `${blog_Api}?page=${page}&limit=${PAGE_SIZE}&status=published,active&order=created_at.desc&short_description=false&long_description=false${
            activeCatId ? `&category_id=${activeCatId}` : ""
          }`
        ).then((r) => r.json()),

    

        // Recent posts
        fetch(
          `${blog_Api}?fields=id,title,slug,featured_image,created_at&status=published,active&order=created_at.desc&limit=5&page=1`
        ).then((r) => r.json()),
      ]);
  if (cancelled) return;
      const blogs = blogRes.data ?? [];
      setTotalBlogs(blogRes.counts?.totalBlogs || 0);

const categoryMap = {};

blogRes.counts?.categories?.forEach((item) => {
  categoryMap[item.category_id] = Number(item.count);
});

setCategories(
  cats.map((c) => ({
    ...c,
    count: categoryMap[c.id] || 0,
  }))
);
      setBlogs(blogs);
console.log(blogs,"blogs")
console.log(recentRes,"recentRes");


      // Pagination
      setPagination(
        blogRes.pagination || {
          currentPage: 1,
          totalPages: 1,
          total: blogs.length,
          limit: PAGE_SIZE,
        }
      );

      // Recent posts
      setRecentPosts(recentRes.data ?? []);

      // Featured post
      const feat =
        blogs.find((b: any) => b.is_featured) ||
        blogs[0] ||
        null;

      setFeaturedPost(feat);
    } catch (err) {
      console.error(err);
    } finally {
     if (!cancelled) {
        setLoading(false);
      }
    }
  };

  fetchData();
   return () => {
    cancelled = true;
  };
}, [page, queryCat]);

const paged = useMemo(() => {
  if (!search.trim()) return blogs;

  const q = search.toLowerCase();

  return blogs.filter(
    (b) =>
      b.title.toLowerCase().includes(q) ||
      (b.short_description ?? "").toLowerCase().includes(q)
  );
}, [blogs, search]);

  const handlePageChange = useCallback(
    (p: number) => {
      setPage(p);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    []
  );

  const getCategoryName = useCallback(
    (catId: string | null) => {
      if (!catId) return null;
      return categories.find((c) => c.id === catId)?.name ?? null;
    },
    [categories]
  );

  const activeCategoryName = useMemo(() => {
    if (!queryCat) return null;
    return categories.find((c) => c.slug === queryCat)?.name ?? null;
  }, [queryCat, categories]);

  if (loading) {
    return (
      <>
      <Seo title="Blog | Vayubooking"/>
        {/* Hero Skeleton */}
        <div className="relative bg-gradient-to-br from-primary-dark via-primary to-secondary pt-28 pb-16">
          <div className="container-site text-center">
            <Skeleton className="h-10 w-48 mx-auto mb-4 bg-white/20" />
            <Skeleton className="h-5 w-80 mx-auto bg-white/10" />
          </div>
        </div>
        <div className="container-site py-12 grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="h-48 w-full rounded-2xl" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
              </div>
            ))}
          </div>
          <div className="space-y-4">
            <Skeleton className="h-12 w-full rounded-2xl" />
            <Skeleton className="h-40 w-full rounded-2xl" />
            <Skeleton className="h-60 w-full rounded-2xl" />
          </div>
        </div>
      </>
    );
  }

  return (
    <>
    <Seo
      title={activeCategoryName ? `${activeCategoryName} Blog | Vayubooking` : "Blog | Vayubooking"}
      description="Latest updates, insights and travel tips from Vayubooking"
    />
      {/* ─── Hero Section ─── */}
      <section className="relative overflow-hidden bg-brand-gradient pt-28 pb-20 md:pt-32 md:pb-24">
        {/* Decorative elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-white/5 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-72 h-72 rounded-full bg-white/5 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-white/[0.02] blur-2xl" />
        </div>

        <div className="container-site relative text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-1.5 mb-6">
            <BookOpen className="w-4 h-4 text-white/80" />
            <span className="text-sm font-medium text-white/80">
              {activeCategoryName || "Our Blog"}
            </span>
          </div>
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-extrabold text-white tracking-tight mb-4">
            {activeCategoryName ? `${activeCategoryName}` : "Our Blog"}
          </h1>
          <p className="text-lg md:text-xl text-white/75 max-w-2xl mx-auto font-medium">
            Latest updates, insights and travel tips
          </p>
          {activeCategoryName && (
            <Link
              to="/blog"
              className="inline-flex items-center gap-1.5 mt-6 text-sm text-white/70 hover:text-white transition-colors"
            >
              <ChevronLeft className="w-4 h-4" /> View all posts
            </Link>
          )}
        </div>

      </section>

      {/* ─── Main Content ─── */}
      <section className="py-12 md:py-16 bg-background">
        <div className="container-site grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* ─── Blog Grid ─── */}
          <div className="lg:col-span-2">
            {!loading && paged.length === 0 ? (
              <div className="text-center py-20">
                <FileX className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
                <h3 className="text-lg font-bold text-foreground mb-2">No posts found</h3>
                <p className="text-muted-foreground">
                  {search ? "Try a different search term." : "Check back later for new content."}
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {paged.map((blog) => {
                    const catName = getCategoryName(blog.category_id);
                    return (
                      <Link key={blog.id} to={`/blog/${blog.slug}`} className="group">
                        <Card className="rounded-2xl overflow-hidden border-border/60 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 h-full flex flex-col">
                          {/* Image */}
                          <div className="relative overflow-hidden aspect-[16/10]">
                            {blog.featured_image ? (
                              <img
                                src={blog.featured_image}
                                alt={blog.title}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                loading="lazy"
                              />
                            ) : (
                              <div className="w-full h-full bg-muted flex items-center justify-center">
                                <BookOpen className="w-10 h-10 text-muted-foreground/20" />
                              </div>
                            )}
                            {/* Category Badge */}
                            {catName && (
                              <Badge className="absolute top-3 left-3 bg-primary/90 text-primary-foreground border-0 text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm shadow-md">
                                {catName}
                              </Badge>
                            )}
                          </div>

                          <CardContent className="p-5 flex flex-col flex-1">
                            {/* Meta */}
                            <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                               {formatDate(blog.created_at)}
                              </span>
                              {blog.added_by && (
                                <span className="flex items-center gap-1">
                                  <User className="w-3 h-3" />
                                  {blog.added_by}
                                </span>
                              )}
                            </div>

                            {/* Title */}
                            <h3 className="font-display font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2 leading-snug mb-2 text-base">
                              {blog.title}
                            </h3>

                            {/* Excerpt */}
                            {blog.short_description && (
                              <p className="text-sm text-muted-foreground line-clamp-3 mb-4 flex-1">
                                {stripHtml(blog.short_description, 200)}
                              </p>
                            )}

                            {/* Read More */}
                            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary group-hover:gap-2.5 transition-all mt-auto">
                              Read More <ArrowRight className="w-3.5 h-3.5" />
                            </span>
                          </CardContent>
                        </Card>
                      </Link>
                    );
                  })}
                </div>

            {pagination.totalPages > 1 && (
  <div className="flex items-center justify-center gap-2 mt-12 flex-wrap">
    <Button
      variant="outline"
      size="sm"
      disabled={pagination.currentPage === 1}
      onClick={() => setPage(pagination.currentPage - 1)}
    >
      <ChevronLeft className="w-4 h-4" />
    </Button>

    

    {(() => {
      const pages: number[] = [];

      let start = Math.max(1, pagination.currentPage - 2);
      let end = Math.min(
        pagination.totalPages,
        pagination.currentPage + 2
      );

      if (pagination.currentPage <= 3) {
        end = Math.min(5, pagination.totalPages);
      }

      if (pagination.currentPage >= pagination.totalPages - 2) {
        start = Math.max(1, pagination.totalPages - 4);
      }

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      return pages.map((p) => (
        <Button
          key={p}
          variant={
            p === pagination.currentPage
              ? "default"
              : "outline"
          }
          size="sm"
          className="w-9 h-9 p-0"
          onClick={() => setPage(p)}
        >
          {p}
        </Button>
      ));
    })()}

    <Button
      variant="outline"
      size="sm"
      disabled={
        pagination.currentPage === pagination.totalPages
      }
      onClick={() => setPage(pagination.currentPage + 1)}
    >
  
      <ChevronRight className="w-4 h-4" />
    </Button>
  </div>
)}
              </>
            )}
          </div>

          {/* ─── Sidebar ─── */}
          <aside className="space-y-6 lg:sticky lg:top-28">
            {/* Search */}
            <Card className="rounded-2xl border-border/60 shadow-sm">
              <CardContent className="p-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Search posts…"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    className="w-full rounded-xl border border-border bg-muted/40 pl-9 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Categories */}
            {categories.length > 0 && (
              <Card className="rounded-2xl border-border/60 shadow-sm">
                <CardContent className="p-5">
                  <h3 className="font-display text-base font-bold text-foreground mb-3 flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-primary" /> Categories
                  </h3>
                  <ul className="space-y-1">
                    <li>
                      <Link
                        to="/blog"
                        className={`flex items-center justify-between py-2 px-3 rounded-lg text-sm transition-colors group ${
                          !queryCat
                            ? "bg-primary/10 text-primary font-semibold"
                            : "text-foreground hover:bg-primary/5 hover:text-primary"
                        }`}
                      >
                        <span className="group-hover:translate-x-0.5 transition-transform">All Posts</span>
                        <span className="text-xs bg-muted text-muted-foreground rounded-full px-2 py-0.5 font-medium">
                         {totalBlogs}
                        </span>
                      </Link>
                    </li>
                    {categories.map((cat) => (
                      <li key={cat.id}>
                        <Link
                          to={`/blog/category/${cat.slug}`}
                          className={`flex items-center justify-between py-2 px-3 rounded-lg text-sm transition-colors group ${
                            queryCat === cat.slug
                              ? "bg-primary/10 text-primary font-semibold"
                              : "text-foreground hover:bg-primary/5 hover:text-primary"
                          }`}
                        >
                          <span className="group-hover:translate-x-0.5 transition-transform">{cat.name}</span>
                          <span className="text-xs bg-muted text-muted-foreground rounded-full px-2 py-0.5 font-medium">
                            {cat.count}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {/* Featured Post */}
            {featuredPost && (
              <Card className="rounded-2xl border-0 overflow-hidden shadow-md">
                <Link to={`/blog/${featuredPost.slug}`} className="group block">
                  <div className="relative">
                    {featuredPost.featured_image ? (
                      <img
                        src={featuredPost.featured_image}
                        alt={featuredPost.title}
                        className="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-40 bg-brand-gradient" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <Badge className="bg-cta text-cta-foreground border-0 text-[10px] font-bold uppercase tracking-wider mb-2 flex items-center gap-1 w-fit">
                        <Flame className="w-3 h-3" /> Featured
                      </Badge>
                      <h4 className="font-display font-bold text-white text-sm line-clamp-2 leading-snug group-hover:text-primary-light transition-colors">
                        {featuredPost.title}
                      </h4>
                    </div>
                  </div>
                </Link>
              </Card>
            )}

            {/* Recent Posts */}
            {recentPosts.length > 0 && (
              <Card className="rounded-2xl border-border/60 shadow-sm">
                <CardContent className="p-5">
                  <h3 className="font-display text-base font-bold text-foreground mb-4 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-primary" /> Recent Posts
                  </h3>
                  <div className="space-y-4">
                    {recentPosts.map((post) => (
                      <Link key={post.id} to={`/blog/${post.slug}`} className="flex gap-3 group">
                        {post.featured_image ? (
                          <img
                            src={post.featured_image}
                            alt={post.title}
                            className="w-[72px] h-[56px] rounded-xl object-cover flex-shrink-0 ring-1 ring-border/40 group-hover:ring-primary/40 transition-all"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-[72px] h-[56px] rounded-xl bg-muted flex-shrink-0" />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                            {post.title}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                           {formatDate(post.created_at)}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
