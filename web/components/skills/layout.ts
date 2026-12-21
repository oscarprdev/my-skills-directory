/**
 * Layout classes the skill screens share with their loading skeletons, so a skeleton can't drift
 * from the real thing. Kept out of the client components because a server component can't read a
 * value exported from a `"use client"` file.
 */

/** The grid of skill cards. */
export const SKILL_GRID = "grid grid-cols-[repeat(auto-fill,minmax(17rem,1fr))] gap-2";

/** The skill page body: install and files on one side, the selected file on the other. */
export const DETAIL_GRID = "grid gap-10 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-12";
