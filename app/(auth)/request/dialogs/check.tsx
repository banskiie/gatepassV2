import React, { useState, useTransition } from "react"
import {
  DialogHeader,
  DialogFooter,
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"

import { Button } from "@/components/ui/button"
import ViewDialog from "./view"
import {
  useDepartRequest,
  useFetchRequest,
  useReturnRequest,
} from "@/modules/request/hooks"
import { Label } from "@/components/ui/label"
import { IRequest } from "@/modules/request/interfaces"
import { format } from "date-fns"

const CheckDialog = ({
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
  const [depart] = useDepartRequest()
  const [complete] = useReturnRequest()
  const request = data?.fetchRequest as IRequest

  const onCheck = ({ type }: { type: "depart" | "return" }) =>
    startTransition(async () => {
      try {
        if (type === "depart") {
          await depart({ variables: { _id: id } })
        } else if (type === "return") {
          await complete({ variables: { _id: id } })
        }
        refetch?.()
        setOpen(false)
      } catch (error) {
        console.error("Failed to approve request:", error)
      }
    })

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Check</Button>
      </DialogTrigger>
      <DialogContent loading={loading}>
        <DialogHeader>
          <DialogTitle>Check Request</DialogTitle>
          <DialogDescription>Details of the request</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-1.5 text-sm my-2">
          <div className="flex flex-col gap-0.5">
            <Label>Requested By</Label>
            <span className="text-muted-foreground break-words whitespace-pre-line w-104">
              {request?.isGuest
                ? `${request?.guestName} (Guest)`
                : `${request?.createdBy?.firstName} ${request?.createdBy?.lastName}`}
            </span>
          </div>
          {request?.vehicle ? (
            <div className="flex flex-col gap-0.5">
              <Label>Vehicle</Label>
              <span className="text-muted-foreground break-words whitespace-pre-line w-104">
                {request?.vehicle?.name}
              </span>
            </div>
          ) : null}
          {request?.items && request?.items.length ? (
            <div className="flex flex-col gap-0.5">
              <Label>Items</Label>
              <span className="text-muted-foreground break-words whitespace-pre-line w-104">
                {request?.items
                  .map((item) => `${item.name} (${item.quantity})`)
                  .join(", ")}
              </span>
            </div>
          ) : null}
          {request?.startingBranch ? (
            <div className="flex flex-col gap-0.5">
              <Label>Destination</Label>
              <span className="text-muted-foreground break-words whitespace-pre-line w-104">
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
              <span className="text-muted-foreground break-words whitespace-pre-line w-104">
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
              <span className="text-muted-foreground break-words whitespace-pre-line w-104">
                {format(new Date(request?.expectedDeparture), "PPpp")}
              </span>
            </div>
          ) : null}
          <ViewDialog id={id} insideView />
        </div>
        <DialogFooter className="">
          <Button
            size="lg"
            disabled={isPending || request?.requestStatus !== "approved"}
            onClick={() => onCheck({ type: "depart" })}
            className="bg-cyan-800 text-white hover:bg-cyan-800/90 w-1/2 flex items-center justify-center"
          >
            Depart
          </Button>
          <Button
            size="lg"
            disabled={isPending || request?.requestStatus !== "departed"}
            onClick={() => onCheck({ type: "return" })}
            className="bg-green-800 text-white hover:bg-green-800/90 w-1/2"
          >
            Return
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default CheckDialog
