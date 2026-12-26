"use client";
import * as React from "react";
import * as Primitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export const Dialog = Primitive.Root;
export const DialogTrigger = Primitive.Trigger;
export const DialogTitle = Primitive.Title;
export const DialogDescription = Primitive.Description;
export function DialogContent({ children, className, closable = true }: { children: React.ReactNode; className?: string; closable?: boolean }) {
  return <Primitive.Portal><Primitive.Overlay className="fixed inset-0 z-[2000] bg-[#17242a]/40 backdrop-blur-sm" /><Primitive.Content className={cn("fixed left-1/2 top-1/2 z-[2001] max-h-[88dvh] w-[calc(100%-32px)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl bg-white p-7 shadow-2xl outline-none", className)}>{children}{closable && <Primitive.Close className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100" aria-label="닫기"><X size={19} /></Primitive.Close>}</Primitive.Content></Primitive.Portal>;
}
