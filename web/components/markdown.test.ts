import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { Markdown } from "./markdown";

const render = (text: string) => renderToStaticMarkup(createElement(Markdown, null, text));

describe("Markdown", () => {
  it("shows raw HTML as text and never loads an image", () => {
    const html = render("<script>alert(1)</script>\n\n![pixel](https://tracker.test/p.png)");
    expect(html).not.toContain("<script");
    expect(html).toContain("&lt;script&gt;");
    expect(html).not.toContain("<img");
    expect(html).toContain("Image: pixel");
  });

  it("opens web links apart from this app and drops the others", () => {
    const html = render("[site](https://example.com) and [run](javascript:alert(1))");
    expect(html).toContain('rel="noopener noreferrer nofollow ugc"');
    expect(html).not.toContain("javascript:");
    expect(html.match(/<a /g)).toHaveLength(1);
  });
});
