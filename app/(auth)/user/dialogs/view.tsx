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
import { useFetchUser } from "@/modules/user/hooks"
import { formatDate } from "date-fns"
import TypeBadge from "@/components/type-badge"
import { IUser } from "@/modules/user/interfaces"
import { IVehicle } from "@/modules/vehicle/interfaces"

export default function ViewDialog({
  id,
  open,
  setOpen,
  row,
  label,
}: {
  id?: string
  open?: boolean
  setOpen?: React.Dispatch<React.SetStateAction<boolean>>
  row?: boolean
  label?: string
}) {
  const { data, loading } = useFetchUser(id)
  const user = data?.fetchUser

  return (
    <Dialog modal open={open} onOpenChange={setOpen}>
      {!row ? (
        <DialogTrigger asChild>
          <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
            {label || "View"}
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
          <DialogTitle>{label || "View User"}</DialogTitle>
          <DialogDescription>Current User Information</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-2 max-h-96 overflow-y-auto">
          <div className="flex flex-col gap-0.5 col-span-2">
            <Label>Name</Label>
            <span className="block text-muted-foreground text-sm">
              {user?.lastName}, {user?.firstName}
            </span>
          </div>
          <div className="flex flex-col gap-0.5 col-span-2">
            <Label>Username</Label>
            <span className="block text-muted-foreground text-sm">
              {user?.username}
            </span>
          </div>
          {user?.contactNumber ? (
            <div className="flex flex-col gap-0.5 col-span-2">
              <Label>Contact Number</Label>
              <span className="block text-muted-foreground text-sm">
                {user?.contactNumber}
              </span>
            </div>
          ) : null}
          {user?.email ? (
            <div className="flex flex-col gap-0.5 col-span-2">
              <Label>Email</Label>
              <span className="block text-muted-foreground text-sm">
                {user?.email}
              </span>
            </div>
          ) : null}
          <div className="flex flex-col gap-0.5 col-span-2">
            <Label>Branch</Label>
            <span className="block text-muted-foreground text-sm">
              {user?.branch?.name}
            </span>
          </div>
          <div className="flex flex-col gap-0.5 col-span-2">
            <Label>Department</Label>
            <span className="block text-muted-foreground text-sm">
              {user?.department?.name}
            </span>
          </div>
          {user?.approverType.length ? (
            <div className="flex flex-col gap-0.5 col-span-2">
              <Label>Approver Type</Label>
              <div className="flex flex-col gap-0.5">
                {user?.approverType?.map((t: string) => (
                  <TypeBadge key={t} type={t} />
                ))}
              </div>
            </div>
          ) : null}
          {user?.endorserType.length ? (
            <div className="flex flex-col gap-0.5 col-span-2">
              <Label>Endorser Type</Label>
              <div className="flex flex-col gap-0.5">
                {user?.endorserType?.map((t: string) => (
                  <TypeBadge key={t} type={t} />
                ))}
              </div>
            </div>
          ) : null}
          {user?.approvers.length ? (
            <div className="flex flex-col gap-0.5 col-span-2">
              <Label>Approvers</Label>
              <div>
                {user?.approvers?.map((a: IUser, idx: number) => (
                  <span
                    className="block text-muted-foreground text-sm"
                    key={idx}
                  >
                    {a.firstName + " " + a.lastName}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
          {user?.endorsers.length ? (
            <div className="flex flex-col gap-0.5 col-span-2">
              <Label>Endorsers</Label>
              <div>
                {user?.endorsers?.map((e: IUser, idx: number) => (
                  <span
                    className="block text-muted-foreground text-sm"
                    key={idx}
                  >
                    {e.firstName + " " + e.lastName}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
          {user?.approverSubordinates.length ? (
            <div className="flex flex-col gap-0.5 col-span-2">
              <Label>Approver Subordinates</Label>
              <div>
                {user?.approverSubordinates?.map((s: IUser, idx: number) => (
                  <span
                    className="block text-muted-foreground text-sm"
                    key={idx}
                  >
                    {s.firstName + " " + s.lastName}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
          {user?.endorserSubordinates.length ? (
            <div className="flex flex-col gap-0.5 col-span-2">
              <Label>Endorser Subordinates</Label>
              <div>
                {user?.endorserSubordinates?.map((s: IUser, idx: number) => (
                  <span
                    className="block text-muted-foreground text-sm"
                    key={idx}
                  >
                    {s.firstName + " " + s.lastName}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
          {user?.approverVehicles.length ? (
            <div className="flex flex-col gap-0.5 col-span-2">
              <Label>Approver Vehicles</Label>
              <div>
                {user?.approverVehicles?.map((v: IVehicle, idx: number) => (
                  <span
                    className="block text-muted-foreground text-sm"
                    key={idx}
                  >
                    {`(${v.plateNumber}) ${v.name}`}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          <div className="flex flex-col gap-0.5 col-span-2">
            <Label>Status</Label>
            <span className="block text-muted-foreground text-sm">
              {user?.status ? "Active" : "Inactive"}
            </span>
          </div>
          {user?.createdAt ? (
            <div className="flex flex-col gap-0.5 col-span-2">
              <Label>Created Date</Label>
              <span className="block text-muted-foreground text-sm">
                {formatDate(user?.createdAt, "PPpp")}
              </span>
            </div>
          ) : null}
          {user?.updatedAt ? (
            <div className="flex flex-col gap-0.5 col-span-2">
              <Label>Updated Date</Label>
              <span className="block text-muted-foreground text-sm">
                {formatDate(user?.updatedAt, "PPpp")}
              </span>
            </div>
          ) : null}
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
