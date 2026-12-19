import type { Metadata } from "next";
import { Creator } from "@/components/creator/creator";

export const metadata: Metadata = {
  title: "Create a skill · Skills Directory",
};

export default function CreatePage() {
  return (
    <main className="flex h-[calc(100dvh-3.5rem)] flex-col">
      <Creator />
    </main>
  );
}
