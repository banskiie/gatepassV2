import {
  FETCH_REQUEST,
  FETCH_ALL_REQUESTS,
  FETCH_REQUEST_TABLE,
  FETCH_PENDING_COUNT_BY_USER,
  FETCH_ACTIVE_REQUESTS_WITH_VEHICLES,
} from "./queries"
import {
  APPROVE_REQUEST,
  CREATE_REQUEST,
  DEPART_REQUEST,
  ENDORSE_REQUEST,
  REJECT_REQUEST,
  RETURN_REQUEST,
  UPDATE_REQUEST,
} from "./mutations"
import { useQuery, useMutation } from "@apollo/client/react"

// Queries
export const useFetchRequest = (_id?: string) =>
  useQuery<any>(FETCH_REQUEST, {
    variables: { _id },
    skip: !_id,
    fetchPolicy: "network-only",
  })
export const useFetchActiveRequestsWithVehicles = () =>
  useQuery<any>(FETCH_ACTIVE_REQUESTS_WITH_VEHICLES, {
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
  type?:
    | "admin"
    | "hr"
    | "monitoring"
    | "self"
    | "approver"
    | "endorser"
    | "history"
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

export const useFetchPendingCountByUser = (id?: string) =>
  useQuery<any>(FETCH_PENDING_COUNT_BY_USER, {
    variables: { _id: id },
    skip: !id,
    fetchPolicy: "network-only",
  })

// Mutations
export const useCreateRequest = () => useMutation<any>(CREATE_REQUEST)
export const useUpdateRequest = () => useMutation<any>(UPDATE_REQUEST)
export const useApproveRequest = () => useMutation<any>(APPROVE_REQUEST)
export const useEndorseRequest = () => useMutation<any>(ENDORSE_REQUEST)
export const useRejectRequest = () => useMutation<any>(REJECT_REQUEST)
export const useDepartRequest = () => useMutation<any>(DEPART_REQUEST)
export const useReturnRequest = () => useMutation<any>(RETURN_REQUEST)
