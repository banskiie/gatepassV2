import {
  FETCH_USER,
  FETCH_ALL_USERS,
  FETCH_USER_OPTIONS,
  FETCH_USER_TABLE,
  FETCH_APPROVER_OPTIONS,
  FETCH_ENDORSER_OPTIONS,
  FETCH_VEHICLE_APPROVER_OPTIONS,
} from "./queries"
import { CHANGE_USER_STATUS, CREATE_USER, UPDATE_USER } from "./mutations"
import { useQuery, useMutation } from "@apollo/client/react"

export const useFetchUser = (_id?: string) =>
  useQuery<any>(FETCH_USER, {
    variables: { _id },
    skip: !_id,
    fetchPolicy: "network-only",
  })
export const useFetchAllUsers = () =>
  useQuery<any>(FETCH_ALL_USERS, {
    fetchPolicy: "network-only",
  })
export const useFetchUserOptions = () =>
  useQuery<any>(FETCH_USER_OPTIONS, {
    fetchPolicy: "network-only",
  })
export const useFetchApproverOptions = () =>
  useQuery<any>(FETCH_APPROVER_OPTIONS, {
    fetchPolicy: "network-only",
  })
export const useFetchEndorserOptions = () =>
  useQuery<any>(FETCH_ENDORSER_OPTIONS, {
    fetchPolicy: "network-only",
  })
export const useFetchVehicleApproverOptions = () =>
  useQuery<any>(FETCH_VEHICLE_APPROVER_OPTIONS, {
    fetchPolicy: "network-only",
  })

export const useFetchUserTable = ({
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
  useQuery<any>(FETCH_USER_TABLE, {
    variables: {
      first,
      after,
      search,
      filter,
      sort,
    },
    fetchPolicy: "network-only",
    pollInterval: 15000, // Refetch data every 15 seconds
  })

// Mutations
export const useCreateUser = () => useMutation<any>(CREATE_USER)
export const useUpdateUser = () => useMutation<any>(UPDATE_USER)
export const useChangeUserStatus = () => useMutation<any>(CHANGE_USER_STATUS)
