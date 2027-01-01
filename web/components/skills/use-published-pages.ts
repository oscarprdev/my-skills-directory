"use client";

import { useState, useTransition } from "react";

import { browserApi, type Page, type PublishedQuery, type PublishedSkill } from "@/lib/api";
import { appendSkills, PUBLISHED_PAGE_SIZE } from "@/lib/published-pages";

type More = {
  /** The first page these follow. */
  first: Page<PublishedSkill>;
  items: PublishedSkill[];
  offset: number;
  total: number;
};

/**
 * The first page from the server, plus the ones loaded here. A new first page (any refresh) drops the
 * rest: keeping them would leave removed skills on screen.
 */
export function usePublishedPages(first: Page<PublishedSkill> | null, query: PublishedQuery = {}) {
  const [more, setMore] = useState<More | null>(null);
  const [error, setError] = useState<{ first: Page<PublishedSkill>; message: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const current = more && more.first === first ? more : null;

  const items = current ? appendSkills(first?.items ?? [], current.items) : (first?.items ?? []);
  const offset = current?.offset ?? first?.items.length ?? 0;
  const total = current?.total ?? first?.total ?? 0;

  function loadMore() {
    if (!first) return;
    setError(null);
    startTransition(async () => {
      try {
        const page = await browserApi.listPublished({ ...query, limit: PUBLISHED_PAGE_SIZE, offset });
        setMore({
          first,
          items: appendSkills(current?.items ?? [], page.items),
          offset: offset + page.items.length,
          // An empty page ends it, whatever the total says.
          total: page.items.length === 0 ? offset : page.total,
        });
      } catch (err) {
        setError({ first, message: err instanceof Error ? err.message : "Couldn't load more skills. Try again." });
      }
    });
  }

  return {
    items,
    total,
    hasMore: offset < total,
    loadMore,
    pending,
    error: error && error.first === first ? error.message : null,
  };
}
