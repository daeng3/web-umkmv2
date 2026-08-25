import * as React from "react";
import { cn } from "@/lib/utils";
import { inputBase } from "@/components/ui/input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, rows = 4, ...props }, ref) => (
  <textarea ref={ref} rows={rows} className={cn(inputBase, "h-auto min-h-[6rem] py-2.5", className)} {...props} />
));
Textarea.displayName = "Textarea";
