import type { Metadata } from "next";

import { HousesGrid } from "@/components/houses/houses-grid";

export const metadata: Metadata = { title: "Dashboard — House Rents Manager" };

export default function DashboardPage() {
  return <HousesGrid />;
}
