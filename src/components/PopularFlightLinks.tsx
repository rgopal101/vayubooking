import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plane } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getIcon } from "@/lib/icons";

type FooterLink = {
  id: string;
  title: string;
  url: string;
  sort_order: number;
  icon: string | null;
};

interface Props {
  location?: string;
  heading?: string;
  columns?: number;
}

export default function PopularFlightLinks({
  location = "footer_flight",
  heading = "Popular Flight Links",
  columns = 3,
}: Props) {
  const [links, setLinks] = useState<FooterLink[]>([]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const { data: menu } = await supabase
        .from("menus")
        .select("id")
        .eq("location", location)
        .maybeSingle();
      if (!menu) return;
      const { data } = await supabase
        .from("menu_items")
        .select("id, label, url, sort_order, icon")
        .eq("menu_id", menu.id)
        .is("parent_id", null)
        .order("sort_order");
      if (mounted && data) {
        setLinks(
          data.map((d: any) => ({
            id: d.id,
            title: d.label,
            url: d.url,
            sort_order: d.sort_order,
            icon: d.icon ?? null,
          }))
        );
      }
    })();
    return () => { mounted = false; };
  }, [location]);

  if (links.length === 0) return null;

  const isInternal = (u: string) => u.startsWith("/");
  const colClass =
    columns >= 4
      ? "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      : columns === 3
      ? "sm:grid-cols-2 lg:grid-cols-3"
      : "sm:grid-cols-2";

  const renderLink = (l: FooterLink) => {
    const CustomIcon = getIcon(l.icon);
    const inner = (
      <>
        {CustomIcon ? (
          <CustomIcon className="w-4 h-4 mt-1 shrink-0 text-emerald-500 group-hover:translate-x-0.5 transition-transform" />
        ) : (
          <Plane className="w-4 h-4 mt-1 shrink-0 text-emerald-500 -rotate-45 group-hover:translate-x-0.5 transition-transform" />
        )}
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