"use client";

import { Select } from "@base-ui/react/select";
import { Check, ChevronDown } from "lucide-react";

import { sortLabels, type SortKey } from "@/lib/skills-query";

const items = Object.entries(sortLabels).map(([value, label]) => ({ value: value as SortKey, label }));

export function SortSelect({ value, onChange }: { value: SortKey; onChange: (value: SortKey) => void }) {
  return (
    <Select.Root items={items} value={value} onValueChange={(v) => v && onChange(v)}>
      <Select.Trigger
        aria-label="Sort skills"
        className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-card px-3 text-sm text-foreground/80 hover:bg-accent data-[popup-open]:bg-accent"
      >
        <span className="text-muted-foreground/70">Sort</span>
        <Select.Value />
        <Select.Icon>
          <ChevronDown className="size-3.5 text-muted-foreground" />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner sideOffset={6} alignItemWithTrigger={false} className="z-30">
          <Select.Popup className="min-w-44 origin-(--transform-origin) rounded-md border border-input bg-popover p-1 shadow-sm transition-[opacity,scale] duration-150 ease-out data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0">
            <Select.List>
              {items.map((item) => (
                <Select.Item
                  key={item.value}
                  value={item.value}
                  className="flex cursor-default items-center gap-2 rounded px-2 py-1.5 text-sm text-foreground/80 outline-none data-[highlighted]:bg-accent data-[highlighted]:text-foreground"
                >
                  <Select.ItemIndicator className="w-3.5">
                    <Check className="size-3.5 text-foreground" />
                  </Select.ItemIndicator>
                  <Select.ItemText>{item.label}</Select.ItemText>
                </Select.Item>
              ))}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
}
