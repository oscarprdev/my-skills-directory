"use client";

import { Autocomplete } from "@base-ui/react/autocomplete";
import { useState, type ComponentProps } from "react";

import { ComboboxContent, ComboboxList } from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";

export type SuggestOption = {
  value: string;
  /** Quiet text at the end of the row, such as the category of a skill. */
  hint?: string;
};

type Props = Pick<ComponentProps<"input">, "id" | "placeholder" | "maxLength" | "aria-invalid" | "aria-describedby"> & {
  value: string;
  onValueChange: (value: string) => void;
  options: SuggestOption[];
  /** Show every option as soon as the input gets focus, not only once the user types. */
  openOnFocus?: boolean;
};

const optionValue = (option: SuggestOption) => option.value;

/**
 * A text input that suggests options as you type. Unlike a select, the text stays free:
 * picking an option just fills it in, and anything else typed is kept as it is.
 */
export function SuggestInput({ value, onValueChange, options, openOnFocus = false, ...inputProps }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <Autocomplete.Root
      items={options}
      value={value}
      onValueChange={onValueChange}
      itemToStringValue={optionValue}
      // Controlled only when asked to open on focus; otherwise typing opens the list by itself.
      open={openOnFocus ? open : undefined}
      onOpenChange={setOpen}
    >
      <Autocomplete.Input
        render={<Input />}
        autoComplete="off"
        spellCheck={false}
        onFocus={openOnFocus ? () => setOpen(true) : undefined}
        onClick={openOnFocus ? () => setOpen(true) : undefined}
        {...inputProps}
      />
      <ComboboxContent className="data-empty:hidden">
        <ComboboxList>
          {(option: SuggestOption) => (
            <Autocomplete.Item
              key={option.value}
              value={option}
              className="flex w-full cursor-default items-center gap-3 rounded-sm px-3 py-2 text-sm outline-hidden select-none data-highlighted:bg-accent"
            >
              <span className="min-w-0 flex-1 truncate">{option.value}</span>
              {option.hint && <span className="shrink-0 text-xs text-muted-foreground">{option.hint}</span>}
            </Autocomplete.Item>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Autocomplete.Root>
  );
}
