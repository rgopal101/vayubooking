import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plane } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type FooterLink = {
  id: string;
  title: string;
  url: string;
  column_group: number | null;
  sort_order: number;
};

interface Props {
  section?: string;
  heading?: string;
  columns?: number;
}

export default function PopularFlightLinks({
  section = "popular_flights",
  heading = "Popular Flight Links",
  columns = 3,
}: Props) {
  const [links, setLinks] = useState<FooterLink[]>([]);

  useEffect(() => {
    let mounted = true;
    supabase
      .from("footer_links")
      .select("id, title, url, column_group, sort_order")
      .eq("section", section)
      .eq("status", "active")
      .order("sort_order")
      .then(({ data }) => {
        if (mounted && data) setLinks(data as FooterLink[]);
      });
    return () => { mounted = false; };
  }, [section]);

  if (links.length === 0) return null;

  // Distribute links into columns (preserves sort order, fills column-by-column row-wise on desktop using CSS grid)
  const isInternal = (u: string) => u.startsWith("/");

  return (
    <section className="py-12 bg-muted">
      <div className="container-site">
        <div className="bg-card rounded-2xl border border-border shadow-sm p-6 md:p-10">
          {heading && (
            <h2 className="font-display text-xl md:text-2xl font-bold text-foreground mb-6 text-center md:text-left">
              {heading}
            </h2>
          )}
          <ul
            className={`grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3`}
            style={{ gridTemplateColumns: `repeat(1, minmax(0,1fr))` }}
          >
            {/* responsive override via tailwind below */}
          </ul>
          <ul
            className={`hidden grid-cols-1 sm:grid sm:grid-cols-2 ${
              columns >= 3 ? "lg:grid-cols-3" : ""
            } ${columns >= 4 ? "xl:grid-cols-4" : ""} gap-x-8 gap-y-3`}
          >
            {links.map(l => (
              <li key={l.id}>
                {isInternal(l.url) ? (
                  <Link
                    to={l.url}
                    className="group inline-flex items-start gap-2 text-[15px] text-primary hover:text-cta hover:underline transition-colors"
                  >
                    <Plane className="w-4 h-4 mt-1 shrink-0 text-emerald-500 -rotate-45 group-hover:translate-x-0.5 transition-transform" />
                    <span>{l.title}</span>
                  </Link>
                ) : (
                  <a
                    href={l.url}
                    rel="noopener noreferrer"
                    className="group inline-flex items-start gap-2 text-[15px] text-primary hover:text-cta hover:underline transition-colors"
                  >
                    <Plane className="w-4 h-4 mt-1 shrink-0 text-emerald-500 -rotate-45 group-hover:translate-x-0.5 transition-transform" />
                    <span>{l.title}</span>
                  </a>
                )}
              </li>
            ))}
          </ul>
          {/* Mobile fallback (single column) */}
          <ul className="grid sm:hidden grid-cols-1 gap-y-3">
            {links.map(l => (
              <li key={l.id}>
                {isInternal(l.url) ? (
                  <Link
                    to={l.url}
                    className="group inline-flex items-start gap-2 text-[15px] text-primary hover:text-cta hover:underline transition-colors"
                  >
                    <Plane className="w-4 h-4 mt-1 shrink-0 text-emerald-500 -rotate-45" />
                    <span>{l.title}</span>
                  </Link>
                ) : (
                  <a
                    href={l.url}
                    rel="noopener noreferrer"
                    className="group inline-flex items-start gap-2 text-[15px] text-primary hover:text-cta hover:underline transition-colors"
                  >
                    <Plane className="w-4 h-4 mt-1 shrink-0 text-emerald-500 -rotate-45" />
                    <span>{l.title}</span>
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}