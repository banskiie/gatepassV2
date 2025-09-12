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
import { useFetchVehicleTable } from "@/modules/vehicle/hooks"
import { IVehicle } from "@/modules/vehicle/interfaces"
import ViewDialog from "./dialogs/view"
import { useSSE } from "@/components/layouts/sse"
import StatusDialog from "./dialogs/status"
import { cn } from "@/lib/utils"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuGroup,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { SettingsIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

const ActionsColumn = ({
  data,
  refreshTable,
}: {
  data?: any
  refreshTable: () => void
}) => {
  const vehicle = data as IVehicle
  const _id = vehicle?._id.toString()
  return (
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
          <DialogForm id={_id} refetch={refreshTable} />
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <StatusDialog id={_id} refetch={refreshTable} />
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
const Page = () => {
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
  } = useFetchVehicleTable({
    first: rows * (currentIndex + 1),
    search: searchKeyword,
    filter: filterState,
    sort: sortState,
  })

  // Fetch Data
  const { data, pageInfo } = useMemo(() => {
    const edges = queryData?.fetchVehicleTable.edges ?? []
    const uniqueNodes = Array.from(
      new Map(
        edges.map(({ node }: { node: IVehicle }) => [node._id, node])
      ).values()
    )
    return {
      data: uniqueNodes,
      pageInfo: queryData?.fetchVehicleTable.pageInfo,
    }
  }, [queryData])

  const refreshTable = useCallback(() => {
    refetch()
  }, [refetch])

  useEffect(() => {
    if (eventData) {
      const { type, payload } = eventData
      if (type === "VEHICLE_UPDATE" && payload.refetch) refetch()
      clearEventData()
    }
  }, [clearEventData, eventData, refetch])

  const columns: ColumnDef<IVehicle | any>[] = useMemo(
    () => [
      {
        id: "select",
        footer: () => (
          <SelectionHeader
            set={setRowSelection}
            state={rowSelection}
            data={data}
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
          />
        ),
        size: 10,
      },
      {
        accessorKey: "name",
        header: () => (
          <SortingHeader
            displayName="Name"
            sortKey="name"
            state={sortState}
            resetPages={resetIndexes}
            set={setSortState}
          />
        ),
        footer: () => (
          <ColumnFilter
            state={filterState}
            set={setFilterState}
            sortKey="name"
            displayName="Name"
            reset={resetIndexes}
          />
        ),
        size: 400,
      },
      {
        accessorKey: "plateNumber",
        header: () => (
          <SortingHeader
            displayName="Plate Number"
            sortKey="plateNumber"
            state={sortState}
            resetPages={resetIndexes}
            set={setSortState}
          />
        ),
        footer: () => (
          <ColumnFilter
            state={filterState}
            set={setFilterState}
            sortKey="plateNumber"
            displayName="Plate Number"
            reset={resetIndexes}
          />
        ),
        size: 150,
      },
      {
        accessorKey: "isAvailable",
        header: () => (
          <SortingHeader
            displayName="In Use"
            sortKey="isAvailable"
            state={sortState}
            resetPages={resetIndexes}
            set={setSortState}
          />
        ),
        footer: () => (
          <ColumnFilter
            state={filterState}
            set={setFilterState}
            sortKey="isAvailable"
            displayName="In Use"
            type="SELECT"
            options={[
              { value: "false", label: "Yes" },
              { value: "true", label: "No" },
            ]}
            reset={resetIndexes}
          />
        ),
        cell: ({ row }) => {
          const status = row.original.isAvailable
          return (
            <span
              className={cn(status ? "text-green-800" : "text-destructive")}
            >
              {!status ? "Yes" : "No"}
            </span>
          )
        },
        size: 20,
      },
      {
        accessorKey: "status",
        header: () => (
          <SortingHeader
            displayName="Status"
            sortKey="status"
            state={sortState}
            resetPages={resetIndexes}
            set={setSortState}
          />
        ),
        footer: () => (
          <ColumnFilter
            state={filterState}
            set={setFilterState}
            sortKey="status"
            displayName="Status"
            type="SELECT"
            options={[
              { value: "true", label: "Active" },
              { value: "false", label: "Inactive" },
            ]}
            reset={resetIndexes}
          />
        ),
        cell: ({ row }) => {
          const status = row.original.status
          return (
            <span
              className={cn(status ? "text-green-800" : "text-destructive")}
            >
              {status ? "Active" : "Inactive"}
            </span>
          )
        },
        size: 20,
      },
    ],
    [data, filterState, rowSelection, sortState]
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
          prev: { fetchVehicleTable: { edges: any[] } },
          { fetchMoreResult }: any
        ) => {
          if (!fetchMoreResult) return prev
          // If prev is still null or loading, skip updating
          if (!prev || loading) return prev
          return {
            fetchVehicleTable: {
              ...fetchMoreResult?.fetchVehicleTable,
              edges: [
                ...prev?.fetchVehicleTable?.edges,
                ...fetchMoreResult.fetchVehicleTable?.edges,
              ],
              pageInfo: fetchMoreResult.fetchVehicleTable?.pageInfo, // Update pagination info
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
        Vehicles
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
        actionButtons={<DialogForm refetch={refreshTable} />}
        rowViewDialog={<ViewDialog row={true} />}
        actions={<ActionsColumn refreshTable={refreshTable} />}
      />
    </div>
  )
}

export default Page
