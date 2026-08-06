import { Suspense } from "react";

import { HouseDetail } from "@/components/houses/house-detail";
import { Skeleton } from "@/components/ui/skeleton";

export default async function HousePage({ params }: PageProps<"/houses/[houseId]">) {
  const { houseId } = await params;

  return (
    <Suspense fallback={<Skeleton className="h-96 rounded-xl" />}>
      <HouseDetail houseId={houseId} />
    </Suspense>
  );
}
