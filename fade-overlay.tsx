import { cn } from "@repo/ui/utils";

export function FadeOverlay({ isActive = false }: { isActive?: boolean }) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute -bottom-[6px] -left-3 -right-3 -top-[6px] z-10 bg-white opacity-0 transition-opacity duration-300",
        isActive && "pointer-events-auto opacity-80"
      )}
    />
  );
}
