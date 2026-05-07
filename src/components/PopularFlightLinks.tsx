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

  const isInternal = (u: string) => u.startsWith("/");
  const colClass =
    columns >= 4
      ? "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      : columns === 3
      ? "sm:grid-cols-2 lg:grid-cols-3"
      : "sm:grid-cols-2";

  const renderLink = (l: FooterLink) => {
    const inner = (
      <>
        <Plane className="w-4 h-4 mt-1 shrink-0 text-emerald-500 -rotate-45 group-hover:translate-x-0.5 transition-transform" />
        <span>{l.title}</span>
      </>
    );
    const cls =
      "group inline-flex items-start gap-2 text-[15px] text-primary hover:text-cta hover:underline transition-colors";
    return isInternal(l.url) ? (
      <Link to={l.url} className={cls}>{inner}</Link>
    ) : (
      <a href={l.url} rel="noopener noreferrer" className={cls}>{inner}</a>
    );
  };

  return (
    <section className="py-12 bg-muted">
      <div className="container-site">
        <div className="bg-card rounded-2xl border border-border shadow-sm p-6 md:p-10">
          {heading && (
            <h2 className="font-display text-xl md:text-2xl font-bold text-foreground mb-6 text-center md:text-left">
              {heading}
            </h2>
          )}
          <ul className={`grid grid-cols-1 ${colClass} gap-x-8 gap-y-3`}>
            {links.map(l => (
              <li key={l.id}>{renderLink(l)}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}