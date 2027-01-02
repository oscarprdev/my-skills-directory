import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

import { externalLink } from "@/lib/safe-link";
import { cn } from "@/lib/utils";

/*
 * Skill content may come from strangers, private and local skills included. Raw HTML stays text
 * (never add `rehype-raw`, and don't set `skipHtml`: the agent reads it, so the reader must too),
 * images are never loaded, and only absolute web and mail addresses become links.
 */

type HtmlNode = { tagName?: string; properties?: Record<string, unknown>; children?: HtmlNode[] };

/** Marks images that sit inside a link, which must not become a link of their own. */
function markLinkedImages() {
  const walk = (node: HtmlNode, inLink: boolean) => {
    if (inLink && node.tagName === "img") node.properties = { ...node.properties, dataLinked: true };
    node.children?.forEach((child) => walk(child, inLink || node.tagName === "a"));
  };
  return (tree: HtmlNode) => walk(tree, false);
}

function ExternalLink({ url, children }: { url: string; children: React.ReactNode }) {
  return (
    <a href={url} title={url} target="_blank" rel="noopener noreferrer nofollow ugc">
      {children}
    </a>
  );
}

const components: Components = {
  a: ({ href, children }) => {
    const url = externalLink(href);
    return url ? <ExternalLink url={url}>{children}</ExternalLink> : <>{children}</>;
  },
  img: ({ src, alt, node }) => {
    const label = `Image: ${alt || "no description"}`;
    const url = node?.properties.dataLinked ? null : externalLink(typeof src === "string" ? src : null);
    return url ? <ExternalLink url={url}>{label}</ExternalLink> : <span>{label}</span>;
  },
};

export function Markdown({ children, className }: { children: string; className?: string }) {
  return (
    <div className={cn("prose-catalog", className)}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[markLinkedImages]} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
