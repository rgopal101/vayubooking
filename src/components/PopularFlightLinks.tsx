import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plane } from "lucide-react";
import { getIcon } from "@/lib/icons";
import { menu_items, menus as menu_Api } from "@/api/Index";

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
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMenu = async () => {
      try {
        setLoading(true);

        // Get menu by location
        const menuRes = await fetch(
          `${menu_Api}?location=${encodeURIComponent(location)}`
        );

        const menuJson = await menuRes.json();

        console.log("Menu Response:", menuJson);

        const menu =
          menuJson?.data?.[0] ||
          menuJson?.menus?.[0] ||
          null;

        if (!menu?.id) {
          console.warn("No menu found for location:", location);
          setLinks([]);
          return;
        }

        // Get menu items
        const itemsRes = await fetch(
          `${menu_items}?menu_id=${menu.id}`
        );

        const itemsJson = await itemsRes.json();

        console.log("Items Response:", itemsJson);

        const items =
          itemsJson?.data ||
          itemsJson?.items ||
          itemsJson ||
          [];

        if (!Array.isArray(items)) {
          console.warn("Menu items are not an array");
          setLinks([]);
          return;
        }

        const formattedLinks: FooterLink[] = items
          .map((item: any) => ({
            id: item.id,
            title: item.label || item.title || "",
            url: item.url || "#",
            sort_order: Number(item.sort_order || 0),
            icon: item.icon || null,
          }))
          .sort((a, b) => a.sort_order - b.sort_order);

        setLinks(formattedLinks);
      } catch (error) {
        console.error("Failed to load footer links:", error);
        setLinks([]);
      } finally {
        setLoading(false);
      }
    };

    loadMenu();
  }, [location]);

  const isInternal = (url: string) =>
    url.startsWith("/") || url.startsWith(window.location.origin);

  const colClass =
    columns >= 4
      ? "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      : columns === 3
      ? "sm:grid-cols-2 lg:grid-cols-3"
      : "sm:grid-cols-2";

  const renderLink = (link: FooterLink) => {
    const CustomIcon = getIcon(link.icon);

    const content = (
      <>
        {CustomIcon ? (
          <CustomIcon className="w-4 h-4 mt-1 shrink-0 text-emerald-500 group-hover:translate-x-0.5 transition-transform" />
        ) : (
          <Plane className="w-4 h-4 mt-1 shrink-0 text-emerald-500 -rotate-45 group-hover:translate-x-0.5 transition-transform" />
        )}
        <span>{link.title}</span>
      </>
    );

    const className =
      "group inline-flex items-start gap-2 text-[15px] text-primary hover:text-cta hover:underline transition-colors";

    return isInternal(link.url) ? (
      <Link to={link.url} className={className}>
        {content}
      </Link>
    ) : (
      <a
        href={link.url}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >
        {content}
      </a>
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

          {loading ? (
            <div className="text-center py-4">
              Loading...
            </div>
          ) : links.length > 0 ? (
            <ul
              className={`grid grid-cols-1 ${colClass} gap-x-8 gap-y-3`}
            >
              {links.map((link) => (
                <li key={link.id}>{renderLink(link)}</li>
              ))}
            </ul>
          ) : (
            <div className="text-muted-foreground text-center py-4">
              No links available.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}