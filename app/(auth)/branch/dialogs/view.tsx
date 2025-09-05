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
import { useFetchBranch } from "@/modules/branch/hooks"
import { formatDate } from "date-fns"
import { Skeleton } from "@/components/ui/skeleton"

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
  const { data, loading } = useFetchBranch(id)
  const branch = data?.fetchBranch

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
          <DialogTitle>View Branch</DialogTitle>
          <DialogDescription>Current Branch Information</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col gap-0.5 col-span-2">
            <Label>Name</Label>
            {loading ? (
              <Skeleton className="h-5 w-full" />
            ) : (
              <span className="block text-muted-foreground text-sm">
                {branch?.name}
              </span>
            )}
          </div>
          <div className="flex flex-col gap-0.5 col-span-2">
            <Label>Address</Label>
            {loading ? (
              <Skeleton className="h-5 w-full" />
            ) : (
              <span className="block text-muted-foreground text-sm">
                {branch?.address}
              </span>
            )}
          </div>
          <div className="flex flex-col gap-0.5 col-span-2">
            <Label>Status</Label>
            {loading ? (
              <Skeleton className="h-5 w-full" />
            ) : (
              <span className="block text-muted-foreground text-sm">
                {branch?.status ? "Active" : "Inactive"}
              </span>
            )}
          </div>
          {branch?.createdAt && (
            <div className="flex flex-col gap-0.5 col-span-2">
              <Label>Created Date</Label>
              <span className="block text-muted-foreground text-sm">
                {formatDate(branch?.createdAt, "PPpp")}
              </span>
            </div>
          )}
          {branch?.updatedAt && (
            <div className="flex flex-col gap-0.5 col-span-2">
              <Label>Updated Date</Label>
              <span className="block text-muted-foreground text-sm">
                {formatDate(branch?.updatedAt, "PPpp")}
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
