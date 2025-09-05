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
import { useFetchBranchTable } from "@/modules/branch/hooks"
import { IBranch } from "@/modules/branch/interfaces"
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
  _id,
  refreshTable,
}: {
  _id?: string
  refreshTable: () => void
}) => {
  if (!_id) return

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
  } = useFetchBranchTable({
    first: rows * (currentIndex + 1),
    search: searchKeyword,
    filter: filterState,
    sort: sortState,
  })

  // Fetch Data
  const { data, pageInfo } = useMemo(() => {
    const edges = queryData?.fetchBranchTable.edges ?? []
    const uniqueNodes = Array.from(
      new Map(
        edges.map(({ node }: { node: IBranch }) => [node._id, node])
      ).values()
    )
    return {
      data: uniqueNodes,
      pageInfo: queryData?.fetchBranchTable.pageInfo,
    }
  }, [queryData])

  const refreshTable = useCallback(() => {
    refetch()
  }, [refetch])

  useEffect(() => {
    if (eventData) {
      const { type, payload } = eventData
      if (type === "BRANCH_UPDATE" && payload.refetch) refetch()
      clearEventData()
    }
  }, [clearEventData, eventData, refetch])

  const columns: ColumnDef<IBranch | any>[] = useMemo(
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
        size: 20,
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
        size: 150,
      },
      {
        accessorKey: "address",
        header: () => (
          <SortingHeader
            displayName="Address"
            sortKey="address"
            state={sortState}
            resetPages={resetIndexes}
            set={setSortState}
          />
        ),
        footer: () => (
          <ColumnFilter
            state={filterState}
            set={setFilterState}
            sortKey="address"
            displayName="Address"
            reset={resetIndexes}
          />
        ),
        size: 450,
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
          prev: { fetchBranchTable: { edges: any[] } },
          { fetchMoreResult }: any
        ) => {
          if (!fetchMoreResult) return prev
          // If prev is still null or loading, skip updating
          if (!prev || loading) return prev
          return {
            fetchBranchTable: {
              ...fetchMoreResult?.fetchBranchTable,
              edges: [
                ...prev?.fetchBranchTable?.edges,
                ...fetchMoreResult.fetchBranchTable?.edges,
              ],
              pageInfo: fetchMoreResult.fetchBranchTable?.pageInfo, // Update pagination info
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
        Branches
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
