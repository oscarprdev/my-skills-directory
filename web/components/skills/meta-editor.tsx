"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { TagsInput } from "@/components/tags-input";
import { api, type Skill } from "@/lib/api";

export function MetaEditor({
  skill,
  categories,
  tagSuggestions,
}: {
  skill: Skill;
  categories: string[];
  tagSuggestions: string[];
}) {
  const router = useRouter();
  const [category, setCategory] = useState(skill.category);
  const [tags, setTags] = useState(skill.tags);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const dirty = category !== skill.category || tags.join(",") !== skill.tags.join(",");

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const updated = await api.updateMeta(skill.name, { category, tags });
      setCategory(updated.category);
      setTags(updated.tags);
      setSaved(true);
      setTimeout(() => setSaved(false), 1500);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <label className="flex flex-col gap-1.5">
        <span className="text-xs text-muted-foreground">Category</span>
        <input
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          list="category-options"
          placeholder="Uncategorized"
          className="h-9 rounded-md border border-transparent bg-muted px-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground/70 focus:border-ring"
        />
        <datalist id="category-options">
          {categories.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </label>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="skill-tags" className="text-xs text-muted-foreground">
          Tags
        </label>
        <TagsInput id="skill-tags" value={tags} onChange={setTags} suggestions={tagSuggestions} />
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
      <button
        type="submit"
        disabled={!dirty || saving}
        className="h-8 rounded-md bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/80 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
      >
        {saving ? "Saving…" : saved ? "Saved" : "Save metadata"}
      </button>
    </form>
  );
}
