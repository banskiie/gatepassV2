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
import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { useFetchRequest } from "@/modules/request/hooks"
import { formatDate } from "date-fns"
import StatusBadge from "@/components/status-badge"
import TypeBadge from "@/components/type-badge"
import { Separator } from "@/components/ui/separator"
import { TPass } from "@/modules/shared/interfaces"
import { IUser } from "@/modules/user/interfaces"
import { cn } from "@/lib/utils"
import Link from "next/link"

const ViewDialog = ({
  id,
  open,
  setOpen,
  row = false,
  insideView = false,
}: {
  id?: string
  open?: boolean
  setOpen?: React.Dispatch<React.SetStateAction<boolean>>
  row?: boolean
  insideView?: boolean
}) => {
  const [viewOpen, setViewOpen] = useState<boolean>(false)
  const { data, loading } = useFetchRequest(open || viewOpen ? id : undefined)
  const request = data?.fetchRequest
  const hasPendingApprovers =
    request?.pendingApprovers &&
    Object.keys(request?.pendingApprovers).some(
      (key) => key !== "__typename" && request?.pendingApprovers[key]?.length
    )
  const hasPendingEndorsers =
    request?.pendingEndorsers &&
    Object.keys(request?.pendingEndorsers).some(
      (key) => key !== "__typename" && request?.pendingEndorsers[key]?.length
    )

  return (
    <Dialog modal open={open || viewOpen} onOpenChange={setOpen || setViewOpen}>
      {row ? null : insideView ? (
        <DialogTrigger asChild>
          <Link
            className="text-green-800 hover:underline font-medium w-fit"
            href="#"
          >
            View more details here
          </Link>
        </DialogTrigger>
      ) : (
        <DialogTrigger asChild>
          <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
            View
          </DropdownMenuItem>
        </DialogTrigger>
      )}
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
        <div className="grid grid-cols-2 gap-2 max-h-[60vh] overflow-y-auto mt-2 mb-3">
          <div className="flex flex-col gap-0.5 col-span-2">
            <Label>Created By → Created For</Label>
            <span className="block text-muted-foreground text-sm">
              {request?.createdBy?.firstName} {request?.createdBy?.lastName} →{" "}
              {request?.isGuest
                ? `${request?.guestName} (Guest)`
                : `${request?.createdFor?.firstName} ${request?.createdFor?.lastName}`}
            </span>
          </div>
          <div className="flex flex-col gap-0.5 col-span-2">
            <Label>Request Status</Label>
            <span className="block text-muted-foreground text-sm">
              <StatusBadge type={request?.requestStatus} />
            </span>
          </div>
          <div className="flex flex-col gap-0.5 col-span-2">
            <Label>Type</Label>
            <div className="flex flex-wrap gap-1">
              {request?.gatepassType?.map((t: string) => (
                <TypeBadge type={t} key={t} />
              ))}
            </div>
          </div>
          {request?.vehicle ? (
            <div className="flex flex-col gap-0.5">
              <Label>Vehicle</Label>
              <span className="block text-muted-foreground text-sm">
                {request?.vehicle?.name}
              </span>
            </div>
          ) : null}
          {request?.startingBranch ? (
            <div className="flex flex-col gap-0.5">
              <Label>Starting Branch</Label>
              <span className="block text-muted-foreground text-sm">
                {request?.startingBranch?.name}
              </span>
            </div>
          ) : null}
          {!!(request?.items && request?.items.length) ? (
            <div className="flex flex-col gap-0.5 col-span-2">
              <Label>Items</Label>
              <div className="flex flex-col">
                {request?.items?.map((item: any, index: number) => (
                  <span
                    className="block text-muted-foreground text-sm"
                    key={index}
                  >
                    <span className="font-medium">
                      {item.quantity} {item.uom}
                    </span>
                    <span> - {item.name}</span>
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          <div className="flex flex-col gap-0.5 col-span-2">
            <Label>Purpose</Label>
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
          </div>

          <Separator className="col-span-2" />
          {!!(request?.approvedBy && request?.approvedBy.length) ? (
            <div className="flex flex-col gap-0.5 col-span-2">
              <Label>Approved By</Label>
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
              <Separator className="col-span-2" />
            </div>
          ) : null}
          {!!(request?.endorsedBy && request?.endorsedBy.length) ? (
            <div className="flex flex-col gap-0.5 col-span-2">
              <Label>Endorsed By</Label>
              <div className="flex flex-col gap-0.5">
                {request.endorsedBy.map(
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
              <Separator className="col-span-2" />
            </div>
          ) : null}
          {!!request?.rejectedBy ? (
            <>
              <div className="flex flex-col gap-0.5">
                <Label>Rejected By</Label>
                <span className="block text-muted-foreground text-sm">
                  {request?.rejectedBy.firstName} {request?.rejectedBy.lastName}
                </span>
              </div>
              <Separator className="col-span-2" />
            </>
          ) : (
            <>
              {" "}
              {hasPendingEndorsers ? (
                <div className="flex flex-col gap-0.5 col-span-2">
                  <Label>Pending Endorsers</Label>
                  <div className="flex flex-col gap-0.5">
                    {Object.keys(request?.pendingEndorsers).length
                      ? Object.keys(request?.pendingEndorsers).map(
                          (key: string) => {
                            if (key === "__typename") return null
                            if (!request?.pendingEndorsers[key]?.length)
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
                                <span> → </span>
                                <span>
                                  {request?.pendingEndorsers[key]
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
                  <Separator className="col-span-2" />
                </div>
              ) : null}
              {hasPendingApprovers ? (
                <div className="flex flex-col gap-0.5 col-span-2">
                  <Label>Pending Approvers</Label>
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
                                <span> → </span>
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
                  <Separator className="col-span-2" />
                </div>
              ) : null}
            </>
          )}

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

export default ViewDialog
