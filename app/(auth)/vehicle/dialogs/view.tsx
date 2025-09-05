import { DialogHeader, DialogFooter } from "@/components/ui/dialog"
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import React from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { useFetchVehicle } from "@/modules/vehicle/hooks"
import { formatDate } from "date-fns"
import { Skeleton } from "@/components/ui/skeleton"
import { IUser } from "@/modules/user/interfaces"

export default function ViewDialog({
  id,
  open,
  setOpen,
  row,
}: {
  id?: string
  open?: boolean
  setOpen?: React.Dispatch<React.SetStateAction<boolean>>
  row?: boolean
}) {
  const { data, loading } = useFetchVehicle(id)
  const vehicle = data?.fetchVehicle

  return (
    <Dialog modal open={open} onOpenChange={setOpen}>
      {!row ? (
        <DialogTrigger asChild>
          <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
            View
          </DropdownMenuItem>
        </DialogTrigger>
      ) : null}
      <DialogContent
        onOpenAutoFocus={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
        showCloseButton={false}
        loading={loading}
      >
        <DialogHeader>
          <DialogTitle>View Vehicle</DialogTitle>
          <DialogDescription>Current Vehicle Information</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col gap-0.5 col-span-2">
            <Label>Name</Label>
            {loading ? (
              <Skeleton className="h-5 w-full" />
            ) : (
              <span className="block text-muted-foreground text-sm">
                {vehicle?.name}
              </span>
            )}
          </div>
          <div className="flex flex-col gap-0.5 col-span-2">
            <Label>Plate Number</Label>
            {loading ? (
              <Skeleton className="h-5 w-full" />
            ) : (
              <span className="block text-muted-foreground text-sm">
                {vehicle?.plateNumber}
              </span>
            )}
          </div>
          {vehicle?.description ? (
            <div className="flex flex-col gap-0.5 col-span-2">
              <Label>Description</Label>
              {loading ? (
                <Skeleton className="h-5 w-full" />
              ) : (
                <span className="block text-muted-foreground text-sm">
                  {vehicle?.description}
                </span>
              )}
            </div>
          ) : null}
          {vehicle?.department?.name ? (
            <div className="flex flex-col gap-0.5 col-span-2">
              <Label>Department</Label>
              {loading ? (
                <Skeleton className="h-5 w-full" />
              ) : (
                <span className="block text-muted-foreground text-sm">
                  {vehicle?.department?.name}
                </span>
              )}
            </div>
          ) : null}
          {vehicle?.branch?.name ? (
            <div className="flex flex-col gap-0.5 col-span-2">
              <Label>Branch</Label>
              {loading ? (
                <Skeleton className="h-5 w-full" />
              ) : (
                <span className="block text-muted-foreground text-sm">
                  {vehicle?.branch?.name}
                </span>
              )}
            </div>
          ) : null}
          {vehicle?.approvers.length ? (
            <div className="flex flex-col gap-0.5 col-span-2">
              <Label>Approvers</Label>
              {loading ? (
                <Skeleton className="h-5 w-full" />
              ) : (
                <span className="block text-muted-foreground text-sm">
                  {vehicle?.approvers
                    ?.map((a: IUser) => a.firstName + " " + a.lastName)
                    .join(", ")}
                </span>
              )}
            </div>
          ) : null}

          <div className="flex flex-col gap-0.5 col-span-2">
            <Label>In Use?</Label>
            {loading ? (
              <Skeleton className="h-5 w-full" />
            ) : (
              <span className="block text-muted-foreground text-sm">
                {vehicle?.isAvailable ? "No" : "Yes"}
              </span>
            )}
          </div>
          <div className="flex flex-col gap-0.5 col-span-2">
            <Label>Status</Label>
            {loading ? (
              <Skeleton className="h-5 w-full" />
            ) : (
              <span className="block text-muted-foreground text-sm">
                {vehicle?.status ? "Active" : "Inactive"}
              </span>
            )}
          </div>
          {vehicle?.createdAt && (
            <div className="flex flex-col gap-0.5 col-span-2">
              <Label>Created Date</Label>
              <span className="block text-muted-foreground text-sm">
                {formatDate(vehicle?.createdAt, "PPpp")}
              </span>
            </div>
          )}
          {vehicle?.updatedAt && (
            <div className="flex flex-col gap-0.5 col-span-2">
              <Label>Updated Date</Label>
              <span className="block text-muted-foreground text-sm">
                {formatDate(vehicle?.updatedAt, "PPpp")}
              </span>
            </div>
          )}
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Close</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
