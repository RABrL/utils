import { FadeOverlay } from "@repo/ui/components/base/fade-overlay";
import React from "react";

export function FadeBox({
  children,
  isFade = false,
}: {
  children: React.ReactNode;
  isFade?: boolean;
}) {
  return (
    <div className="relative">
      {children}
      <FadeOverlay isActive={isFade} />
    </div>
  );
}
