import { cn } from "@repo/ui/utils";

export function LoadingOverlay({ isLoading = false }: { isLoading?: boolean }) {
  return (
    <div
      className={cn(
        "-inset-1 z-10 bg-white/60 absolute overflow-hidden",
        isLoading ? "block" : "hidden",
      )}
    >
      <div
        className={cn(
          "absolute inset-0 bg-gradient-to-r animate-shimmer bg-transparent from-transparent from-0% via-white/90 via-20% to-transparent to-40%",
          isLoading ? "block" : "hidden",
        )}
      />
    </div>
  );
}
