"use client"
import { useCallback, useEffect, useMemo, useState } from "react"
import { ColumnDef, RowSelectionState } from "@tanstack/react-table"

import { Checkbox } from "@/components/ui/checkbox"
import ColumnFilter from "@/components/column-filter"
import SortingHeader from "@/components/sorting-header"
import SelectionHeader from "@/components/selection-header"
import { DataTable } from "@/components/data-table"
import DialogForm from "./dialogs/form"
import { IFilterState, ISortState } from "@/modules/shared/interfaces"
import { useFetchRequestTable } from "@/modules/request/hooks"
import { IRequest } from "@/modules/request/interfaces"
import ViewDialog from "./dialogs/view"
import { useSSE } from "@/components/layouts/sse"
import { format } from "date-fns"
import TypeBadge from "@/components/type-badge"
import { Badge } from "@/components/ui/badge"
import StatusBadge from "@/components/status-badge"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuGroup,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { CheckSquare, SettingsIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useSession } from "next-auth/react"
import { IUser } from "@/modules/user/interfaces"
import ApproveDialog from "./dialogs/approve"
import RejectDialog from "./dialogs/reject"
import EndorseDialog from "./dialogs/endorse"
import CheckDialog from "./dialogs/check"

const ActionsColumn = ({
  data,
  user,
  refetch,
}: {
  data?: any
  user: IUser | undefined
  refetch?: () => void
}) => {
  const request = data as IRequest
  const _id = request?._id.toString()

  const showApprove =
    !!(
      user?.role === "admin" ||
      user?.role === "hr" ||
      !!(
        user?.approverSubordinates?.find(
          (s: IUser) =>
            s._id === request?.createdBy?._id ||
            s._id === request?.createdFor?._id
        ) &&
        user?.approverType.includes("itinerary") &&
        request?.approvedBy &&
        request?.approvedBy.filter((a) => a.pass === "itinerary").length === 0
      )
    ) &&
    !!(
      request?.requestStatus === "pending" ||
      request?.requestStatus === "endorsed" ||
      request?.requestStatus === "rejected"
    ) &&
    !!(request?.createdFor?._id != user?._id)
  const showEndorse = !!(
    user?.role === "user" &&
    user?.endorserSubordinates?.find(
      (s: IUser) =>
        s._id === request?.createdBy?._id || s._id === request?.createdFor?._id
    ) &&
    user?.endorserType.includes("itinerary") &&
    request?.endorsedBy &&
    request?.endorsedBy.length === 0 &&
    !!(
      request?.requestStatus === "pending" ||
      request?.requestStatus === "rejected"
    )
  )
  const showReject =
    !!(
      user?.role === "admin" ||
      user?.role === "hr" ||
      user?.approverSubordinates?.find(
        (s: IUser) =>
          s._id === request?.createdBy?._id ||
          s._id === request?.createdFor?._id
      ) ||
      user?.endorserSubordinates?.find(
        (s: IUser) =>
          s._id === request?.createdBy?._id ||
          s._id === request?.createdFor?._id
      ) ||
      !!(
        !!(
          user?._id === request?.createdFor?._id ||
          user?._id === request?.createdBy?._id
        ) &&
        !!(
          request?.requestStatus === "pending" ||
          request?.requestStatus === "approved" ||
          request?.requestStatus === "endorsed"
        )
      )
    ) &&
    !!(
      request?.requestStatus === "pending" ||
      request?.requestStatus === "endorsed" ||
      request?.requestStatus === "approved"
    ) &&
    user?.role !== "monitoring"
  const showCheck =
    user?.role === "monitoring" &&
    !!(
      request?.requestStatus === "approved" ||
      request?.requestStatus === "departed"
    )

  return (
    <div className="flex justify-end items-end gap-1">
      {showApprove ? <ApproveDialog id={_id} refetch={refetch} /> : null}
      {showEndorse ? <EndorseDialog id={_id} refetch={refetch} /> : null}
      {showReject ? <RejectDialog id={_id} refetch={refetch} /> : null}
      {showCheck ? (
        <CheckDialog id={_id} />
      ) : (
        <DropdownMenu modal>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <SettingsIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="max-w-40" side="left" align="start">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <ViewDialog id={_id} />
              <DialogForm id={_id} refetch={refetch} />
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  )
}

const checkTableType = (user: IUser | undefined) => {
  if (!user) return "admin"
  if (user.role === "admin" || user.role === "hr") return "admin"
  if (user.role === "user") return "self"
  if (user.role === "monitoring") return "monitoring"
}

const Page = () => {
  // Current Session
  const { data: session } = useSession()
  const user = session?.user as IUser
  const tableType = checkTableType(user)
  // Page States
  const [currentIndex, setCurrentIndex] = useState<number>(0)
  const [maxIndex, setMaxIndex] = useState<number>(0)
  const [rows, setRows] = useState<number>(10) // Limit per page
  const [searchKeyword, setSearchKeyword] = useState<string>("") // Global search keyword
  const [filterState, setFilterState] = useState<IFilterState[]>([]) // Per-column filtering state
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [sortState, setSortState] = useState<ISortState>({
    key: "_id",
    order: "DESC",
  })
  const { eventData, clearEventData } = useSSE()
  const {
    data: queryData,
    loading,
    fetchMore,
    refetch,
  } = useFetchRequestTable({
    userId: user?._id.toString(),
    type: tableType,
    first: rows * (currentIndex + 1),
    search: searchKeyword,
    filter: filterState,
    sort: sortState,
  })

  // Fetch Data
  const { data, pageInfo } = useMemo(() => {
    const edges = queryData?.fetchRequestTable.edges ?? []
    const uniqueNodes = Array.from(
      new Map(
        edges.map(({ node }: { node: IRequest }) => [node._id, node])
      ).values()
    )
    return {
      data: uniqueNodes,
      pageInfo: queryData?.fetchRequestTable.pageInfo,
    }
  }, [queryData])

  const refreshTable = useCallback(() => {
    refetch()
  }, [refetch])

  useEffect(() => {
    if (eventData) {
      const { type, payload } = eventData
      if (type === "REQUEST_UPDATE" && payload.refetch) refetch()
      clearEventData()
    }
  }, [clearEventData, eventData, refetch])

  const columns: ColumnDef<IRequest | any>[] = useMemo(
    () => [
      {
        accessorKey: "updatedAt",
        header: () => (
          <SortingHeader
            displayName="Date Updated"
            sortKey="updatedAt"
            state={sortState}
            resetPages={resetIndexes}
            set={setSortState}
          />
        ),
        footer: () => (
          <ColumnFilter
            state={filterState}
            set={setFilterState}
            sortKey="updatedAt"
            displayName="Date Updated"
            type="DATE"
            reset={resetIndexes}
          />
        ),
        cell: ({ row }) => {
          const updatedAt = row.original.updatedAt
          const isBTrip = row.original.isBusinessTrip
          return (
            <div>
              <span className="block">
                {format(updatedAt, "MMM d, h:mm a")}
              </span>
              {isBTrip ? (
                <Badge
                  variant="outline"
                  className="border-purple-600 text-purple-900"
                >
                  Business Trip
                </Badge>
              ) : null}
            </div>
          )
        },
        size: 40,
      },
      {
        accessorKey: "createdBy.firstName",
        header: () => (
          <SortingHeader
            displayName="Requested By"
            sortKey="createdBy.firstName"
            state={sortState}
            resetPages={resetIndexes}
            set={setSortState}
          />
        ),
        footer: () => (
          <ColumnFilter
            state={filterState}
            set={setFilterState}
            sortKey="requestedBy"
            displayName="Requested By"
            reset={resetIndexes}
          />
        ),
        cell: ({ row }) => {
          const createdBy = row.original.createdBy
          const createdFor = row.original.createdFor
          const isGuest = row.original.isGuest
          const guestName = row.original.guestName
          if (isGuest && guestName)
            return (
              <div className="text-wrap max-w-[150px] truncate">
                <span className="block font-medium text-amber-600">
                  {guestName}
                </span>
                <span className="block text-[0.65rem] text-muted-foreground">
                  (
                  {createdBy
                    ? `${createdBy.firstName} ${createdBy.lastName}`
                    : "N/A"}
                  )
                </span>
              </div>
            )
          if (createdBy._id === createdFor?._id || !createdFor)
            return (
              <div className="text-wrap max-w-[150px] truncate">
                <span className="block font-medium">
                  {createdBy.firstName} {createdBy.lastName}
                </span>
              </div>
            )
          return (
            <div className="text-wrap max-w-[150px] truncate">
              <span className="block font-medium max-w-[150px] truncate">
                {createdFor
                  ? `${createdFor.firstName} ${createdFor.lastName}`
                  : "N/A"}
              </span>
              <span className="block text-[0.65rem] text-muted-foreground">
                (
                {createdBy
                  ? `${createdBy.firstName} ${createdBy.lastName}`
                  : "N/A"}
                )
              </span>
            </div>
          )
        },
        size: 120,
      },
      {
        accessorKey: "vehicle.name",
        header: () => (
          <SortingHeader
            displayName="Vehicle"
            sortKey="vehicle.name"
            state={sortState}
            resetPages={resetIndexes}
            set={setSortState}
          />
        ),
        footer: () => (
          <ColumnFilter
            state={filterState}
            set={setFilterState}
            sortKey="vehicle.name"
            displayName="Vehicle"
            reset={resetIndexes}
          />
        ),
        cell: ({ row }) => {
          const vehicle = row.original.vehicle
          return (
            <div className="text-wrap max-w-[150px] truncate">
              {vehicle ? (
                <span className="block">{vehicle.name}</span>
              ) : (
                <span className="text-muted-foreground">No vehicle</span>
              )}
            </div>
          )
        },
        size: 120,
      },
      {
        accessorKey: "gatepassType",
        header: () => (
          <SortingHeader
            displayName="Type"
            sortKey="gatepassType"
            state={sortState}
            resetPages={resetIndexes}
            set={setSortState}
          />
        ),
        footer: () => (
          <ColumnFilter
            state={filterState}
            set={setFilterState}
            sortKey="gatepassType"
            displayName="Type"
            type="SELECT"
            options={[
              { value: "itinerary", label: "Itinerary" },
              { value: "vehicle", label: "Vehicle" },
              { value: "emergency", label: "Emergency" },
              { value: "sick_leave", label: "Sick Leave" },
            ]}
            reset={resetIndexes}
          />
        ),
        cell: ({ row }) => {
          const { gatepassType, approvedBy } = row.original
          return (
            <div className="flex flex-col gap-0.5">
              {gatepassType.map((t: string) => (
                <div key={t} className="flex items-center gap-1">
                  {approvedBy.find(
                    (a: { pass: string; user: IUser }) => a.pass === t
                  ) ? (
                    <CheckSquare
                      className="size-3.5 text-green-800"
                      strokeWidth={3}
                    />
                  ) : null}
                  <TypeBadge type={t} />
                </div>
              ))}
            </div>
          )
        },
        size: 40,
      },
      {
        accessorKey: "purposes",
        header: "Destination",
        footer: () => (
          <ColumnFilter
            state={filterState}
            set={setFilterState}
            sortKey="destination"
            displayName="Destination"
            reset={resetIndexes}
          />
        ),
        cell: ({ row }) => {
          return (
            <div className="text-wrap max-w-[150px] truncate">
              {row.original.purposes
                .map(
                  (p: { destination: string; reason: string }) => p.destination
                )
                .join(", ")}
            </div>
          )
        },
        size: 150,
      },
      {
        accessorKey: "expectedDeparture",
        header: () => (
          <SortingHeader
            displayName="Departure"
            sortKey="expectedDeparture"
            state={sortState}
            resetPages={resetIndexes}
            set={setSortState}
          />
        ),
        footer: () => (
          <ColumnFilter
            state={filterState}
            set={setFilterState}
            sortKey="expectedDeparture"
            displayName="Departure"
            type="DATE"
            reset={resetIndexes}
          />
        ),
        cell: ({ row }) => {
          const expectedDeparture = row.original.expectedDeparture
          return format(expectedDeparture, "MMM d, h:mm a")
        },
        size: 40,
      },
      {
        accessorKey: "requestStatus",
        header: () => (
          <SortingHeader
            displayName="Status"
            sortKey="requestStatus"
            state={sortState}
            resetPages={resetIndexes}
            set={setSortState}
          />
        ),
        footer: () => (
          <ColumnFilter
            state={filterState}
            set={setFilterState}
            sortKey="requestStatus"
            type="SELECT"
            options={[
              { value: "pending", label: "Pending" },
              { value: "endorsed", label: "Endorsed" },
              { value: "approved", label: "Approved" },
              { value: "departed", label: "Departed" },
              { value: "completed", label: "Completed" },
              { value: "rejected", label: "Rejected" },
              { value: "expired", label: "Expired" },
            ]}
            displayName="Status"
            reset={resetIndexes}
          />
        ),
        cell: ({ row }) => {
          const status = row.original.requestStatus
          return <StatusBadge type={status} />
        },
        size: 40,
      },
    ],
    [filterState, sortState]
  )

  const nextPage = async (after?: string) => {
    if (pageInfo?.hasNextPage && after) {
      // Wait until prev is not null or loading is false
      if (!queryData || loading) {
        // Optionally, you can show a loading indicator here
        return
      }
      await fetchMore({
        variables: {
          first: rows,
          after,
          search: searchKeyword,
        },
        updateQuery: (
          prev: { fetchRequestTable: { edges: any[] } },
          { fetchMoreResult }: any
        ) => {
          if (!fetchMoreResult) return prev
          // If prev is still null or loading, skip updating
          if (!prev || loading) return prev
          return {
            fetchRequestTable: {
              ...fetchMoreResult?.fetchRequestTable,
              edges: [
                ...prev?.fetchRequestTable?.edges,
                ...fetchMoreResult.fetchRequestTable?.edges,
              ],
              pageInfo: fetchMoreResult.fetchRequestTable?.pageInfo, // Update pagination info
            },
          }
        },
      })
    }
  }

  // Reset Pages
  const resetIndexes = () => {
    setMaxIndex(0)
    setCurrentIndex(0)
  }

  const onSearch = (keyword: string) => {
    setSearchKeyword(keyword)
    resetIndexes()
  }

  const onRowChange = (rows: number) => {
    setRows(rows)
    resetIndexes()
  }

  return (
    <div className="h-full w-full flex flex-col gap-1 p-3">
      <span className="block text-2xl text-foreground font-semibold">
        Requests
      </span>
      <DataTable
        columns={columns}
        data={data}
        loading={!queryData && loading}
        rows={rows}
        onRowChange={onRowChange}
        nextPage={nextPage}
        pageInfo={pageInfo}
        currentIndex={currentIndex}
        setCurrentIndex={setCurrentIndex}
        maxIndex={maxIndex}
        setMaxIndex={setMaxIndex}
        onSearch={onSearch}
        filterState={filterState}
        clearFilters={() => {
          resetIndexes()
          setFilterState([])
        }}
        sortState={sortState}
        clearSorting={() => {
          resetIndexes()
          setSortState({ key: "_id", order: "DESC" })
        }}
        setRowSelection={setRowSelection}
        rowSelection={rowSelection}
        actionButtons={
          !!(user && user.role === "monitoring") ? null : (
            <DialogForm refetch={refreshTable} />
          )
        }
        rowViewDialog={
          !!(user && user.role === "monitoring") ? null : (
            <ViewDialog row={true} />
          )
        }
        actions={<ActionsColumn user={user} refetch={refreshTable} />}
      />
    </div>
  )
}

export default Page
