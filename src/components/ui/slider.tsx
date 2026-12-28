"use client";

import { Slider as Primitive } from "radix-ui";

interface Props {
  value: number;
  max: number;
  onChange: (value: number) => void;
  label: string;
  valueText: string;
}

/** From shadcn/ui, restyled. The bar is 44px tall to the touch, and speaks a sentence instead of a number. */
export function Slider({ value, max, onChange, label, valueText }: Props) {
  return (
    <Primitive.Root className="relative flex h-11 w-full touch-none items-center select-none" value={[value]} min={0} max={max} step={1} onValueChange={([v]) => onChange(v!)}>
      <Primitive.Track className="relative h-1 grow bg-rule"><Primitive.Range className="absolute h-full bg-teal" /></Primitive.Track>
      <Primitive.Thumb aria-label={label} aria-valuetext={valueText} className="relative block h-8 w-6 cursor-grab rounded-[2px] border-2 border-teal bg-white transition-colors after:absolute after:-inset-2.5 hover:bg-pale active:cursor-grabbing active:bg-teal" />
    </Primitive.Root>
  );
}
