"use client"
import { GroupIcon, SettingsIcon } from "lucide-react"
import { useCallback, useMemo, useState } from "react"
import { ColumnDef, RowSelectionState } from "@tanstack/react-table"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
import { Checkbox } from "@/components/ui/checkbox"
import ColumnFilter from "@/components/column-filter"
import SortingHeader from "@/components/sorting-header"
import SelectionHeader from "@/components/selection-header"
import { DataTable } from "@/components/data-table"
import DialogForm from "./dialogs/form"
// import UpdateStatus from "./dialogs/status"
// import SetBatchStatusDialog from "./dialogs/batch-status"
// import ViewDialog from "./dialogs/view"
import { IFilterState, ISortState } from "@/modules/shared/interfaces"
import { useFetchBranchTable } from "@/modules/branch/hooks"
import { IBranch } from "@/modules/branch/interfaces"
import Link from "next/link"
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import ViewDialog from "./dialogs/view"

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
  const {
    data: queryData,
    loading,
    fetchMore,
    refetch,
  } = useFetchBranchTable({
    first: rows,
    search: searchKeyword,
    filter: filterState,
    sort: sortState,
  })

  // Fetch Data
  const { data, pageInfo } = useMemo(() => {
    const edges = queryData?.fetchBranchTable.edges || []
    return {
      data: edges.map((edge: { node: IBranch }) => edge.node),
      pageInfo: queryData?.fetchBranchTable.pageInfo,
    }
  }, [queryData])

  const refreshTable = useCallback(() => {
    refetch()
    resetIndexes()
  }, [refetch])

  const columns: ColumnDef<IBranch>[] = useMemo(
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
            displayName="Filter Name"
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
            displayName="Filter Address"
            reset={resetIndexes}
          />
        ),
        size: 450,
      },
      {
        accessorKey: "actions",
        header: "Actions",
        cell: ({ row }) => {
          const [open, setOpen] = useState<boolean>(false)

          return (
            <DropdownMenu
              open={open}
              onOpenChange={(isOpen) => setOpen(isOpen)}
              modal
            >
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <SettingsIcon />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="max-w-40"
                side="left"
                align="start"
              >
                <DropdownMenuLabel>Settings</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  {/* <DropdownMenuItem asChild>
                    <Link
                      href={`/branch/${row.original._id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View
                    </Link>
                  </DropdownMenuItem> */}
                  <ViewDialog id={row.original._id as string} />
                  <DialogForm
                    id={row.original._id as string}
                    refetch={refreshTable}
                  />
                  {/* <ViewDialog
                    id={row.original._id.toString()}
                    onClose={onClose}
                  />
                  
                  <DropdownMenuSeparator />
                  <ResetPassword
                    id={row.original._id.toString()}
                    onClose={onClose}
                  />
                  <UpdateStatus
                    id={row.original._id.toString()}
                    status={row.original.isActive}
                    onClose={() => onClose()}
                  /> */}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          )
        },
        size: 20,
      },
    ],
    [data, filterState, refreshTable, rowSelection, sortState]
  )

  const nextPage = (after?: string) => {
    if (pageInfo?.hasNextPage && after) {
      fetchMore({
        variables: {
          first: rows,
          after,
          search: searchKeyword,
        },
        updateQuery: (prev: any, { fetchMoreResult }: any) => {
          if (!fetchMoreResult) return prev
          return {
            fetchBranchTable: {
              ...fetchMoreResult.fetchBranchTable,
              edges: [
                ...prev.fetchBranchTable.edges,
                ...fetchMoreResult.fetchBranchTable.edges,
              ],
              pageInfo: fetchMoreResult.fetchBranchTable.pageInfo, // Update pagination info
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

  // const BatchMenu = () => {
  //   const [open, setOpen] = useState<boolean>(false)
  //   const onClose = () => {
  //     setOpen(false)
  //     refetch()
  //   }
  //   return (
  //     <DropdownMenu
  //       open={open}
  //       onOpenChange={(isOpen) => setOpen(isOpen)}
  //       modal
  //     >
  //       <DropdownMenuTrigger asChild>
  //         <Button variant="outline">
  //           <GroupIcon />
  //           Batch
  //         </Button>
  //       </DropdownMenuTrigger>
  //       <DropdownMenuContent className="max-w-32" side="left" align="start">
  //         <DropdownMenuLabel>Batch</DropdownMenuLabel>
  //         <DropdownMenuSeparator />
  //         <DropdownMenuGroup>
  //           <SetBatchStatusDialog
  //             ids={Object.keys(rowSelection)}
  //             onClose={onClose}
  //           />
  //         </DropdownMenuGroup>
  //       </DropdownMenuContent>
  //     </DropdownMenu>
  //   )
  // }

  return (
    <div className="h-full w-full flex flex-col gap-1 p-3">
      <span className="block text-2xl text-foreground font-semibold">
        Branches
      </span>
      <DataTable
        columns={columns}
        data={data}
        loading={loading}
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
        // batchMenu={<BatchMenu />}
        rowViewDialog={<ViewDialog row={true} />}
      />
    </div>
  )
}

export default Page
