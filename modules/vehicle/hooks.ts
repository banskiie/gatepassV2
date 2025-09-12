import {
  FETCH_VEHICLE,
  FETCH_ALL_VEHICLES,
  FETCH_VEHICLE_OPTIONS,
  FETCH_VEHICLE_TABLE,
} from "./queries"
import {
  CREATE_VEHICLE,
  UPDATE_VEHICLE,
  CHANGE_VEHICLE_STATUS,
} from "./mutations"
import { useQuery, useMutation } from "@apollo/client/react"

// Queries
export const useFetchVehicle = (_id?: string) =>
  useQuery<any>(FETCH_VEHICLE, {
    variables: { _id },
    skip: !_id,
    fetchPolicy: "network-only",
  })
export const useFetchAllVehicles = () =>
  useQuery<any>(FETCH_ALL_VEHICLES, {
    fetchPolicy: "network-only",
  })
export const useFetchVehicleOptions = () =>
  useQuery<any>(FETCH_VEHICLE_OPTIONS, {
    fetchPolicy: "network-only",
  })
export const useFetchVehicleTable = ({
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
  useQuery<any>(FETCH_VEHICLE_TABLE, {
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
export const useCreateVehicle = () => useMutation<any>(CREATE_VEHICLE)
export const useUpdateVehicle = () => useMutation<any>(UPDATE_VEHICLE)
export const useChangeVehicleStatus = () =>
  useMutation<any>(CHANGE_VEHICLE_STATUS)
