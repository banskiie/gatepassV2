import React, { useState } from "react"
import {
  DialogHeader,
  DialogFooter,
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog"

import { Button } from "@/components/ui/button"
import { ThumbsUp } from "lucide-react"
import ViewDialog from "./view"
import { useFetchRequest } from "@/modules/request/hooks"
import { Label } from "@/components/ui/label"
import { IRequest } from "@/modules/request/interfaces"
import { format } from "date-fns"

export default function ApproveDialog({ id }: { id?: string }) {
  if (!id) return null
  const [open, setOpen] = useState<boolean>(false)
  const { data, loading } = useFetchRequest(id)
  const request = data?.fetchRequest as IRequest
  return (
    <Dialog loading={loading} open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="icon" variant="ghost">
          <ThumbsUp />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Approve Request?</DialogTitle>
          <DialogDescription>
            <span className="block">Do you want to approve this request?</span>
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-1.5 text-sm my-2">
          <div className="flex flex-col gap-0.5">
            <Label>Requested By</Label>
            <span className="text-muted-foreground">
              {request?.isGuest
                ? `${request?.guestName} (Guest)`
                : `${request?.createdBy?.firstName} ${request?.createdBy?.lastName}`}
            </span>
          </div>
          {request?.vehicle ? (
            <div className="flex flex-col gap-0.5">
              <Label>Vehicle</Label>
              <span className="text-muted-foreground">
                {request?.vehicle?.name}
              </span>
            </div>
          ) : null}
          {request?.items && request?.items.length ? (
            <div className="flex flex-col gap-0.5">
              <Label>Items</Label>
              <span className="text-muted-foreground">
                {request?.items
                  .map((item) => `${item.name} (${item.quantity})`)
                  .join(", ")}
              </span>
            </div>
          ) : null}
          {request?.startingBranch ? (
            <div className="flex flex-col gap-0.5">
              <Label>Destination</Label>
              <span className="text-muted-foreground">
                {request?.startingBranch?.name} &rarr;{" "}
                {request?.purposes
                  ?.map(
                    (p: { reason: string; destination: string }) =>
                      p.destination
                  )
                  .join("&rarr;")}
              </span>
            </div>
          ) : null}
          {request?.purposes.length ? (
            <div className="flex flex-col gap-0.5">
              <Label>Reason</Label>
              <span className="text-muted-foreground">
                {request?.purposes
                  ?.map(
                    (p: { reason: string; destination: string }) => p.reason
                  )
                  .join("&rarr;")}
              </span>
            </div>
          ) : null}
          {request?.expectedDeparture ? (
            <div className="flex flex-col gap-0.5">
              <Label>Expected Departure</Label>
              <span className="text-muted-foreground">
                {format(new Date(request?.expectedDeparture), "PPpp")}
              </span>
            </div>
          ) : null}
          <ViewDialog id={id} insideView />
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Close</Button>
          </DialogClose>
          <Button>Approve</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
