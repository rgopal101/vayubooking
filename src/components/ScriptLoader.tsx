import { useEffect } from "react";

interface ScriptLoaderProps {
  header?: string;
  body?: string;
  footer?: string;
}

export default function ScriptLoader({
  header,
  body,
  footer,
}: ScriptLoaderProps) {
  useEffect(() => {
    const addedElements: HTMLElement[] = [];

    const inject = (html?: string, position: "head" | "body" = "body") => {
      if (!html) return;

      const container = document.createElement("div");
      container.innerHTML = html;

      Array.from(container.childNodes).forEach((node) => {
        // Handle <script> tags
        if (node.nodeName === "SCRIPT") {
          const oldScript = node as HTMLScriptElement;

          // Ignore unfinished tracking snippets instead of sending requests with placeholder IDs.
          if (/<YOUR-[A-Z0-9_-]+>/i.test(oldScript.text || "")) return;

          const newScript = document.createElement("script");

          // Copy all attributes (src, async, etc.)
          Array.from(oldScript.attributes).forEach((attr) => {
            newScript.setAttribute(attr.name, attr.value);
          });

          // Copy inline JS
          newScript.text = oldScript.text;

          if (position === "head") {
            document.head.appendChild(newScript);
          } else {
            document.body.appendChild(newScript);
          }

          addedElements.push(newScript);
        } else {
          // Handle noscript, iframe, div, etc.
          const element = node as HTMLElement;

          if (position === "head") {
            document.head.appendChild(element);
          } else {
            document.body.appendChild(element);
          }

          addedElements.push(element);
        }
      });
    };

    // Header script → <head>
    inject(header, "head");

    // Body script → <body>
    inject(body, "body");

    // Footer script → end of <body>
    inject(footer, "body");

    return () => {
      addedElements.forEach((el) => el.remove());
    };
  }, [header, body, footer]);

  return null;
}