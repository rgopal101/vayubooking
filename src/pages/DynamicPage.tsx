import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Seo from "@/components/Seo";
import NotFound from "./NotFound";
import HeroBanner from "@/components/HeroBanner";
import { Skeleton } from "@/components/ui/skeleton";
import { sanitizeHtml, extractContent } from "@/lib/htmlUtils";
import { blogs, offers, pages_Api } from "@/api/Index";


type ContentType = "page" | "blog" | "offer";

type PageData = {
  id: string;
  title: string;
  slug: string;
  status: string;
  meta_title: string | null;
  meta_description: string | null;
  content: string;
  image: string | null;
  contentType: ContentType;
  show_flight_form: boolean;
};

export default function DynamicPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [page, setPage] = useState<PageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

 useEffect(() => {
  const fetchContent = async () => {
    setLoading(true);
    setNotFound(false);

    try {
      // 1. Check pages
      const pageRes = await fetch(`${pages_Api}?slug=${slug}`);
      const pageJson = await pageRes.json();

      if (pageJson?.data) {
        const pageData = pageJson.data;

        setPage({
          id: pageData.id,
          title: pageData.title,
          slug: pageData.slug,
          status: pageData.status,
          meta_title: pageData.meta_title,
          meta_description: pageData.meta_description,
          content: extractContent(pageData.content),
          image: pageData.image ?? null,
          contentType: "page",
          show_flight_form: pageData.show_flight_form ?? true,
        });

        setLoading(false);
        return;
      }

      // 2. Check blogs
      const blogRes = await fetch(`${blogs}?slug=${slug}`);
      const blogJson = await blogRes.json();

      if (blogJson?.data) {
        navigate(`/blog/${slug}`, { replace: true });
        return;
      }

      // 3. Check offers
      const offerRes = await fetch(`${offers}?slug=${slug}`);
      const offerJson = await offerRes.json();

      if (offerJson?.data) {
        navigate(`/offer/${slug}`, { replace: true });
        return;
      }

      // Not found
      setNotFound(true);
    } catch (error) {
      console.error("Error fetching content:", error);
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  if (slug) fetchContent();
}, [slug, navigate]);

  if (loading) {
    return (

        <div className="pt-20">
          <Skeleton className="w-full h-[340px] md:h-[420px]" />
          <div className="container-site py-12 max-w-4xl space-y-4">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        </div>
    );
  }

  if (notFound || !page) return <NotFound />;

  return (
    <>
    <Seo title={page.meta_title || page.title} description={page.meta_description || undefined} ogImage={page.image || undefined}/>
      <HeroBanner
        title={page.title}
        image={page.image}
        breadcrumbs={[{ label: page.title }]}
        showFlightForm={page.show_flight_form}
      />

      <section className="py-12 md:py-16 bg-background">
        <div className="container-site">
          <article className="bg-card rounded-2xl border border-border/60 shadow-sm overflow-hidden">
            {page.image && (
              <img
                src={page.image}
                alt={page.title}
                className="w-full h-auto max-h-[480px] object-cover"
                loading="eager"
              />
            )}
            <div className="p-6 md:p-10">
              <h1 className="font-display text-2xl md:text-3xl lg:text-4xl font-extrabold text-foreground leading-tight mb-6">
                {page.title}
              </h1>
              <hr className="border-border/60 mb-6" />
              <div
                className="prose prose-lg max-w-none
                  prose-headings:font-display prose-headings:text-foreground
                  prose-p:text-foreground/85 prose-p:leading-relaxed
                  prose-a:text-primary prose-a:no-underline hover:prose-a:underline
                  prose-img:rounded-xl prose-img:shadow-md
                  prose-blockquote:border-primary/40 prose-blockquote:bg-muted/30 prose-blockquote:rounded-r-xl prose-blockquote:py-1
                  rich-content"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(page.content) }}
              />
            </div>
          </article>
        </div>
      </section>

    </>
  );
}
