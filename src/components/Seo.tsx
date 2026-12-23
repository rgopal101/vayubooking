// components/Seo.tsx
import { useEffect } from "react";
import { useCanonical } from "@/hooks/useCanonical";
import { useSeoDefaults } from "@/hooks/useSeoDefaults";

interface SeoProps {
  title?: string;
  description?: string;
  canonicalUrl?: string;
  ogImage?: string;
  keywords?: string;
}

function setMeta(
  name: string,
  content: string,
  attr: "name" | "property" = "name"
) {
  let el = document.querySelector(
    `meta[${attr}="${name}"]`
  ) as HTMLMetaElement | null;

  if (!content) {
    el?.remove();
    return;
  }

  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }

  el.setAttribute("content", content);
}

function setJsonLd(id: string, json: object) {
  let el = document.getElementById(id) as HTMLScriptElement | null;

  if (!el) {
    el = document.createElement("script");
    el.id = id;
    el.type = "application/ld+json";
    document.head.appendChild(el);
  }

  el.textContent = JSON.stringify(json);
}

export default function Seo({
  title,
  description,
  canonicalUrl,
  ogImage,
  keywords,
}: SeoProps) {
  const seo = useSeoDefaults();

  useCanonical(canonicalUrl, seo?.canonical_base_url);

  useEffect(() => {
    if (!seo) return;

    const finalTitle = title || seo.default_meta_title || "";
    const finalDesc = description || seo.default_meta_description || "";
    const finalOgImage = ogImage || seo.og_image || "";
    const finalKeywords = keywords || seo.default_meta_keywords || "";

    document.title = finalTitle;

    setMeta("description", finalDesc);
    setMeta("keywords", finalKeywords);
    setMeta("robots", seo.robots_default || "");

    setMeta("og:title", finalTitle, "property");
    setMeta("og:description", finalDesc, "property");
    setMeta("og:image", finalOgImage, "property");
    setMeta("og:type", "website", "property");
    setMeta("og:url", window.location.href, "property");

    setMeta("twitter:card", "summary_large_image");
    setMeta("twitter:title", finalTitle);
    setMeta("twitter:description", finalDesc);
    setMeta("twitter:image", finalOgImage);

    if (seo.schema_org_name) {
      setJsonLd("org-jsonld", {
        "@context": "https://schema.org",
        "@type": "Organization",
        name: seo.schema_org_name,
        url: seo.schema_org_url,
        logo: seo.schema_org_logo,
      });
    }
  }, [seo, title, description, ogImage, keywords]);

  return null;
}