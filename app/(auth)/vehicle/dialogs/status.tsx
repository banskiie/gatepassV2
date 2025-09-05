"use client"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useState, useTransition } from "react"
import {
  useChangeVehicleStatus,
  useFetchVehicle,
} from "@/modules/vehicle/hooks"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"

const StatusDialog = ({
  id,
  refetch,
}: {
  id?: string
  refetch?: () => void
}) => {
  const [open, setOpen] = useState<boolean>(false)
  const [isPending, startTransition] = useTransition()
  const [updateStatus] = useChangeVehicleStatus()
  const { data, loading } = useFetchVehicle(id || undefined)
  const vehicle = data?.fetchVehicle

  const onSubmit = () =>
    startTransition(async () => {
      try {
        const res = await updateStatus({
          variables: { _id: id, status: !vehicle?.status },
        })
        if (res) {
          refetch?.()
          setOpen(false)
        }
      } catch (error: any) {
        console.error(error)
        throw new Error(error?.message || "Something went wrong.")
      }
    })

  return (
    <Dialog modal open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
          Change Status
        </DropdownMenuItem>
      </DialogTrigger>
      <DialogContent
        onOpenAutoFocus={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
        showCloseButton={false}
        loading={loading}
      >
        <DialogHeader>
          <DialogTitle>
            {vehicle?.status ? "Deactivate" : "Activate"} Vehicle:{" "}
            {vehicle?.name}
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to{" "}
            {vehicle?.status ? "deactivate" : "activate"} this vehicle?{" "}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" disabled={isPending}>
              Close
            </Button>
          </DialogClose>
          <Button onClick={onSubmit} disabled={isPending}>
            Submit
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default StatusDialog
