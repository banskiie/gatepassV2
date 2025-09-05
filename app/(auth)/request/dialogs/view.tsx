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
import { useFetchRequest } from "@/modules/request/hooks"
import { formatDate } from "date-fns"
import { Skeleton } from "@/components/ui/skeleton"
import StatusBadge from "@/components/status-badge"
import TypeBadge from "@/components/type-badge"
import { Separator } from "@/components/ui/separator"
import { TPass } from "@/modules/shared/interfaces"
import { IUser } from "@/modules/user/interfaces"
import { cn } from "@/lib/utils"
import { Loader2 } from "lucide-react"
import { DialogOverlay } from "@/components/ui/dialog"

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
  const { data, loading } = useFetchRequest(id)
  const request = data?.fetchRequest
  const hasPendingApprovers =
    request?.pendingApprovers &&
    Object.keys(request?.pendingApprovers).some(
      (key) => key !== "__typename" && request?.pendingApprovers[key]?.length
    )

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
          <DialogTitle>View Request</DialogTitle>
          <DialogDescription>Current Request Information</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-2 max-h-[60vh] overflow-y-auto">
          <div className="flex flex-col gap-0.5 col-span-2">
            <Label>Created By → Created For</Label>
            {loading ? (
              <Skeleton className="h-5 w-full" />
            ) : (
              <span className="block text-muted-foreground text-sm">
                {request?.createdBy?.firstName} {request?.createdBy?.lastName} →{" "}
                {request?.isGuest
                  ? `${request?.guestName} (Guest)`
                  : `${request?.createdFor?.firstName} ${request?.createdFor?.lastName}`}
              </span>
            )}
          </div>
          <div className="flex flex-col gap-0.5 col-span-2">
            <Label>Request Status</Label>
            {loading ? (
              <Skeleton className="h-5 w-full" />
            ) : (
              <span className="block text-muted-foreground text-sm">
                <StatusBadge type={request?.requestStatus} />
              </span>
            )}
          </div>
          <div className="flex flex-col gap-0.5 col-span-2">
            <Label>Type</Label>
            {loading ? (
              <Skeleton className="h-5 w-full" />
            ) : (
              <div className="flex flex-wrap gap-1">
                {request?.gatepassType?.map((t: string) => (
                  <TypeBadge type={t} key={t} />
                ))}
              </div>
            )}
          </div>
          <div className="flex flex-col gap-0.5 col-span-2">
            <Label>Purpose</Label>
            {loading ? (
              <Skeleton className="h-5 w-full" />
            ) : (
              <div className="flex flex-wrap gap-1">
                {request?.purposes?.map(
                  (
                    t: {
                      destination: string
                      reason: string
                    },
                    idx: number
                  ) => (
                    <span
                      className="block text-muted-foreground text-sm"
                      key={idx}
                    >
                      {t.destination} → {t.reason}
                    </span>
                  )
                )}
              </div>
            )}
          </div>
          <Separator className="col-span-2" />
          {!!(request?.approvedBy && request?.approvedBy.length) ? (
            <div className="flex flex-col gap-0.5 col-span-2">
              <Label>Approved By</Label>
              {loading ? (
                <Skeleton className="h-5 w-full" />
              ) : (
                <div className="flex flex-col gap-0.5">
                  {request.approvedBy.map(
                    (
                      a: {
                        user: IUser
                        pass: TPass
                      },
                      idx: number
                    ) => (
                      <div className="flex gap-1" key={idx}>
                        <span className="block text-muted-foreground text-sm">
                          <span
                            className={cn(
                              "font-medium capitalize" +
                                (() => {
                                  switch (a.pass) {
                                    case "sick_leave":
                                      return " text-blue-700"
                                    case "vehicle":
                                      return " text-orange-600"
                                    case "itinerary":
                                      return " text-green-700"
                                    case "emergency":
                                      return " text-destructive"
                                    default:
                                      return ""
                                  }
                                })()
                            )}
                          >
                            {a.pass.replace("_", " ")}
                          </span>{" "}
                          → {a.user.firstName} {a.user.lastName}
                        </span>
                      </div>
                    )
                  )}
                </div>
              )}
            </div>
          ) : null}
          {hasPendingApprovers ? (
            <div className="flex flex-col gap-0.5 col-span-2">
              <Label>Pending Approvers</Label>
              {loading ? (
                <Skeleton className="h-5 w-full" />
              ) : (
                <div className="flex flex-col gap-0.5">
                  {Object.keys(request?.pendingApprovers).length
                    ? Object.keys(request?.pendingApprovers).map(
                        (key: string) => {
                          if (key === "__typename") return null
                          if (!request?.pendingApprovers[key]?.length)
                            return null
                          return (
                            <span
                              className="block text-muted-foreground text-sm"
                              key={key}
                            >
                              <span
                                className={cn(
                                  "font-medium capitalize" +
                                    (() => {
                                      switch (key) {
                                        case "sick_leave":
                                          return " text-blue-700"
                                        case "vehicle":
                                          return " text-orange-600"
                                        case "itinerary":
                                          return " text-green-700"
                                        case "emergency":
                                          return " text-destructive"
                                        default:
                                          return ""
                                      }
                                    })()
                                )}
                              >
                                {key.replace("_", " ")}
                              </span>
                              <span> - </span>
                              <span>
                                {request?.pendingApprovers[key]
                                  ?.map(
                                    (a: {
                                      firstName: string
                                      lastName: string
                                    }) => `${a.firstName} ${a.lastName}`
                                  )
                                  .join(", ")}
                              </span>
                            </span>
                          )
                        }
                      )
                    : null}
                </div>
              )}
            </div>
          ) : null}
          <Separator className="col-span-2" />

          {request?.expectedDeparture && (
            <div className="flex flex-col gap-0.5">
              <Label>Expected Departure</Label>
              <span className="block text-muted-foreground text-sm">
                {formatDate(request?.expectedDeparture, "PPpp")}
              </span>
            </div>
          )}
          {request?.expectedReturn && (
            <div className="flex flex-col gap-0.5">
              <Label>Expected Return</Label>
              <span className="block text-muted-foreground text-sm">
                {formatDate(request?.expectedReturn, "PPpp")}
              </span>
            </div>
          )}
          {request?.actualDeparture && (
            <div className="flex flex-col gap-0.5">
              <Label>Actual Departure</Label>
              <span className="block text-muted-foreground text-sm">
                {formatDate(request?.actualDeparture, "PPpp")}
              </span>
            </div>
          )}
          {request?.actualReturn && (
            <div className="flex flex-col gap-0.5">
              <Label>Actual Return</Label>
              <span className="block text-muted-foreground text-sm">
                {formatDate(request?.actualReturn, "PPpp")}
              </span>
            </div>
          )}
          {request?.createdAt && (
            <div className="flex flex-col gap-0.5">
              <Label>Created Date</Label>
              <span className="block text-muted-foreground text-sm">
                {formatDate(request?.createdAt, "PPpp")}
              </span>
            </div>
          )}
          {request?.updatedAt && (
            <div className="flex flex-col gap-0.5">
              <Label>Updated Date</Label>
              <span className="block text-muted-foreground text-sm">
                {formatDate(request?.updatedAt, "PPpp")}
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
