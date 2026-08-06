"use client";

import useSWR, { mutate as globalMutate } from "swr";
import { Plus, Home as HomeIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { HouseFormDialog } from "@/components/houses/house-form-dialog";
import { HouseCard } from "@/components/houses/house-card";
import { fetcher, apiRequest } from "@/lib/fetcher";
import type { HouseWithCount } from "@/types";

const HOUSES_KEY = "/api/houses";

export function HousesGrid() {
  const { data: houses, isLoading, mutate } = useSWR<HouseWithCount[]>(HOUSES_KEY, fetcher);

  const handleDelete = async (id: string) => {
    try {
      await apiRequest(`/api/houses/${id}`, "DELETE");
      toast.success("House deleted");
      mutate((current) => current?.filter((h) => h.id !== id), { revalidate: false });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete house");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Your houses</h1>
          <p className="text-sm text-muted-foreground">
            Manage properties, rooms and monthly rent details.
          </p>
        </div>
        <HouseFormDialog
          onSaved={() => globalMutate(HOUSES_KEY)}
          trigger={
            <Button>
              <Plus className="size-4" /> Add house
            </Button>
          }
        />
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      )}

      {!isLoading && houses?.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed py-16 text-center">
          <HomeIcon className="size-8 text-muted-foreground" />
          <div>
            <p className="font-medium">No houses yet</p>
            <p className="text-sm text-muted-foreground">Add your first property to get started.</p>
          </div>
          <HouseFormDialog
            onSaved={() => globalMutate(HOUSES_KEY)}
            trigger={
              <Button>
                <Plus className="size-4" /> Add house
              </Button>
            }
          />
        </div>
      )}

      {!isLoading && houses && houses.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {houses.map((house) => (
            <HouseCard
              key={house.id}
              house={house}
              onUpdated={() => mutate()}
              onDeleted={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
