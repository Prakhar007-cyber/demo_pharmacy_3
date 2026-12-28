"use client";

import { Command as Primitive } from "cmdk";
import type { ComponentProps } from "react";

/** From shadcn/ui, restyled in globals.css under .finder. */
export const Command = Primitive;
export const CommandList = Primitive.List;
export const CommandItem = Primitive.Item;

export function CommandInput(props: ComponentProps<typeof Primitive.Input>) {
  return <Primitive.Input className="h-14 w-full min-w-0 flex-1 bg-transparent px-4 text-xl outline-none sm:text-lg" {...props} />;
}
