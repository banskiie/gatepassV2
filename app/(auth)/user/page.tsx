"use client"
import { useCallback, useMemo, useState } from "react"
import { ColumnDef, RowSelectionState } from "@tanstack/react-table"
import { Checkbox } from "@/components/ui/checkbox"
import ColumnFilter from "@/components/column-filter"
import SortingHeader from "@/components/sorting-header"
import SelectionHeader from "@/components/selection-header"
import { DataTable } from "@/components/data-table"
import DialogForm from "./dialogs/form"
import { IFilterState, ISortState } from "@/modules/shared/interfaces"
import { useFetchUserTable } from "@/modules/user/hooks"
import { IUser } from "@/modules/user/interfaces"
import ViewDialog from "./dialogs/view"
import StatusDialog from "./dialogs/status"
import { cn } from "@/lib/utils"
import TypeBadge from "@/components/type-badge"
import RoleBadge from "@/components/role-badge"
import ResetPasswordDialog from "./dialogs/reset-password"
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
  const user = data as IUser
  const _id = user?._id.toString()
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
          <ResetPasswordDialog id={_id} refetch={refreshTable} />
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
  const {
    data: queryData,
    loading,
    fetchMore,
    refetch,
    error
  } = useFetchUserTable({
    first: rows * (currentIndex + 1),
    search: searchKeyword,
    filter: filterState,
    sort: sortState,
  })

  if (error) console.error(error)

  // Fetch Data
  const { data, pageInfo } = useMemo(() => {
    const edges = queryData?.fetchUserTable.edges ?? []
    const uniqueNodes = Array.from(
      new Map(
        edges.map(({ node }: { node: IUser }) => [node._id, node])
      ).values()
    )
    return {
      data: uniqueNodes,
      pageInfo: queryData?.fetchUserTable.pageInfo,
    }
  }, [queryData])

  const refreshTable = useCallback(() => {
    refetch()
  }, [refetch])

  const columns: ColumnDef<IUser | any>[] = useMemo(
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
        accessorKey: "lastName",
        header: () => (
          <SortingHeader
            displayName="Full Name"
            sortKey="lastName"
            state={sortState}
            resetPages={resetIndexes}
            set={setSortState}
          />
        ),
        footer: () => (
          <ColumnFilter
            state={filterState}
            set={setFilterState}
            sortKey="fullName"
            displayName="Full Name"
            reset={resetIndexes}
          />
        ),
        size: 150,
        cell: ({ row }) =>
          `${row.original.lastName}, ${row.original.firstName}`,
      },
      {
        accessorKey: "username",
        header: () => (
          <SortingHeader
            displayName="Username"
            sortKey="username"
            state={sortState}
            resetPages={resetIndexes}
            set={setSortState}
          />
        ),
        footer: () => (
          <ColumnFilter
            state={filterState}
            set={setFilterState}
            sortKey="username"
            displayName="Username"
            reset={resetIndexes}
          />
        ),
        size: 150,
      },
      {
        accessorKey: "role",
        header: () => (
          <SortingHeader
            displayName="Role"
            sortKey="role"
            state={sortState}
            resetPages={resetIndexes}
            set={setSortState}
          />
        ),
        footer: () => (
          <ColumnFilter
            state={filterState}
            set={setFilterState}
            sortKey="role"
            displayName="Role"
            reset={resetIndexes}
          />
        ),
        size: 150,
        cell: ({ row }) => {
          return (
            <div className="flex flex-col gap-0.5">
              <RoleBadge key={row.original.role} type={row.original.role} />
            </div>
          )
        },
      },
      {
        accessorKey: "approverType",
        header: () => (
          <SortingHeader
            displayName="Type"
            sortKey="approverType"
            state={sortState}
            resetPages={resetIndexes}
            set={setSortState}
          />
        ),
        footer: () => (
          <ColumnFilter
            state={filterState}
            set={setFilterState}
            sortKey="approverType"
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
          const { approverType } = row.original
          return (
            <div className="flex flex-col gap-0.5">
              {approverType.map((t: string, i: number) => (
                <TypeBadge type={t} key={i} />
              ))}
            </div>
          )
        },
        size: 40,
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
          prev: { fetchUserTable: { edges: any[] } },
          { fetchMoreResult }: any
        ) => {
          if (!fetchMoreResult) return prev
          // If prev is still null or loading, skip updating
          if (!prev || loading) return prev
          return {
            fetchUserTable: {
              ...fetchMoreResult?.fetchUserTable,
              edges: [
                ...prev?.fetchUserTable?.edges,
                ...fetchMoreResult.fetchUserTable?.edges,
              ],
              pageInfo: fetchMoreResult.fetchUserTable?.pageInfo, // Update pagination info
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
        Users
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
