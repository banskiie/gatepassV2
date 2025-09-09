import {
  FETCH_REQUEST,
  FETCH_ALL_REQUESTS,
  FETCH_REQUEST_TABLE,
} from "./queries"
import { CREATE_REQUEST, UPDATE_REQUEST } from "./mutations"
import { useQuery, useMutation } from "@apollo/client/react"

// Queries
export const useFetchRequest = (_id?: string) =>
  useQuery<any>(FETCH_REQUEST, {
    variables: { _id },
    skip: !_id,
    fetchPolicy: "network-only",
  })
export const useFetchAllRequests = () =>
  useQuery<any>(FETCH_ALL_REQUESTS, {
    fetchPolicy: "network-only",
  })
export const useFetchRequestTable = ({
  userId,
  type,
  first,
  after,
  search,
  filter,
  sort,
}: {
  userId?: string
  type?: "admin" | "hr" | "monitoring" | "self" | "approver" | "endorser"
  first?: number
  after?: string
  search?: string
  filter?: any[]
  sort?: any
}) =>
  useQuery<any>(FETCH_REQUEST_TABLE, {
    variables: {
      userId,
      type,
      first,
      after,
      search,
      filter,
      sort,
    },
    fetchPolicy: "network-only",
  })

// Mutations
export const useCreateRequest = () => useMutation<any>(CREATE_REQUEST)
export const useUpdateRequest = () => useMutation<any>(UPDATE_REQUEST)
