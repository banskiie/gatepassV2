import {
  FETCH_BRANCH,
  FETCH_ALL_BRANCHES,
  FETCH_BRANCH_OPTIONS,
  FETCH_BRANCH_TABLE,
} from "./queries"
import { CREATE_BRANCH, UPDATE_BRANCH, CHANGE_BRANCH_STATUS } from "./mutations"
import { useQuery, useMutation } from "@apollo/client/react"

// Queries
export const useFetchBranch = (_id?: string) =>
  useQuery<any>(FETCH_BRANCH, {
    variables: { _id },
    skip: !_id,
    fetchPolicy: "network-only",
  })
export const useFetchAllBranches = () =>
  useQuery<any>(FETCH_ALL_BRANCHES, {
    fetchPolicy: "network-only",
  })
export const useFetchBranchOptions = () =>
  useQuery<any>(FETCH_BRANCH_OPTIONS, {
    fetchPolicy: "network-only",
  })
export const useFetchBranchTable = ({
  first,
  after,
  search,
  filter,
  sort,
}: {
  first: number
  after?: string
  search?: string
  filter?: any[]
  sort?: any
}) =>
  useQuery<any>(FETCH_BRANCH_TABLE, {
    variables: {
      first,
      after,
      search,
      filter,
      sort,
    },
    fetchPolicy: "network-only",
    pollInterval: 15000, // Refetch data every 5 seconds
  })

// Mutations
export const useCreateBranch = () => useMutation<any>(CREATE_BRANCH)
export const useUpdateBranch = () => useMutation<any>(UPDATE_BRANCH)
export const useChangeBranchStatus = () =>
  useMutation<any>(CHANGE_BRANCH_STATUS)
