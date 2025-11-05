import { LoadingOverlay } from "@repo/ui/components/base/loading-overlay";

export function LoadingBox({
  children,
  isLoading = false,
}: {
  children: React.ReactNode;
  isLoading?: boolean;
}) {
  return (
    <div className="relative">
      {children}
      <LoadingOverlay isLoading={isLoading} />
    </div>
  );
}
