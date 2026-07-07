import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type ShellCardProps = {
  className?: string;
  children: ReactNode;
};

export function ShellCard({ className, children }: ShellCardProps) {
  return <div className={cn("panel p-5 sm:p-6", className)}>{children}</div>;
}
