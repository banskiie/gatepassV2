import React, { useState, useTransition } from "react"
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
import { useEndorseRequest, useFetchRequest } from "@/modules/request/hooks"
import { Label } from "@/components/ui/label"
import { IRequest } from "@/modules/request/interfaces"
import { format } from "date-fns"

const EndorseDialog = ({
  id,
  refetch,
}: {
  id?: string
  refetch?: () => void
}) => {
  if (!id) return null
  const [open, setOpen] = useState<boolean>(false)
  const { data, loading } = useFetchRequest(open ? id : undefined)
  const [isPending, startTransition] = useTransition()
  const [endorse] = useEndorseRequest()
  const request = data?.fetchRequest as IRequest

  const onSubmit = () =>
    startTransition(async () => {
      try {
        await endorse({ variables: { _id: id } })
        refetch?.()
        setOpen(false)
      } catch (error) {
        console.error("Failed to endorse request:", error)
      }
    })

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="icon" variant="ghost">
          <ThumbsUp className="text-cyan-600" />
        </Button>
      </DialogTrigger>
      <DialogContent
        onOpenAutoFocus={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
        showCloseButton={false}
        loading={loading}
      >
        <DialogHeader>
          <DialogTitle className="text-cyan-600">Endorse Request</DialogTitle>
          <DialogDescription>
            <span className="block">
              Do you want to{" "}
              <span className="font-medium text-cyan-600 underline">
                endorse
              </span>{" "}
              this request?
            </span>
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-1.5 text-sm my-2">
          <div className="flex flex-col gap-0.5">
            <Label>Requested By</Label>
                          <span className="text-muted-foreground lg:w-112 break-words whitespace-pre-line">

              {request?.isGuest
                ? `${request?.guestName} (Guest)`
                : `${request?.createdBy?.firstName} ${request?.createdBy?.lastName}`}
            </span>
          </div>
          {request?.vehicle ? (
            <div className="flex flex-col gap-0.5">
              <Label>Vehicle</Label>
                            <span className="text-muted-foreground lg:w-112 break-words whitespace-pre-line">

                {request?.vehicle?.name}
              </span>
            </div>
          ) : null}
          {request?.items && request?.items.length ? (
            <div className="flex flex-col gap-0.5">
              <Label>Items</Label>
                            <span className="text-muted-foreground lg:w-112 break-words whitespace-pre-line">

                {request?.items
                  .map((item) => `${item.name} (${item.quantity})`)
                  .join(", ")}
              </span>
            </div>
          ) : null}
          {request?.startingBranch ? (
            <div className="flex flex-col gap-0.5">
              <Label>Destination</Label>
                            <span className="text-muted-foreground lg:w-112 break-words whitespace-pre-line">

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
                            <span className="text-muted-foreground lg:w-112 break-words whitespace-pre-line">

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
                            <span className="text-muted-foreground lg:w-112 break-words whitespace-pre-line">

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
          <Button
            disabled={isPending}
            onClick={onSubmit}
            className="bg-cyan-600 text-white hover:bg-cyan-600/90"
          >
            Endorse
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default EndorseDialog
