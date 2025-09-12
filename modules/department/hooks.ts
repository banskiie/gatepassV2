import {
  FETCH_DEPARTMENT,
  FETCH_ALL_DEPARTMENTS,
  FETCH_DEPARTMENT_OPTIONS,
  FETCH_DEPARTMENT_TABLE,
} from "./queries"
import {
  CREATE_DEPARTMENT,
  UPDATE_DEPARTMENT,
  CHANGE_DEPARTMENT_STATUS,
} from "./mutations"
import { useQuery, useMutation } from "@apollo/client/react"

// Queries
export const useFetchDepartment = (_id?: string) =>
  useQuery<any>(FETCH_DEPARTMENT, {
    variables: { _id },
    skip: !_id,
    fetchPolicy: "network-only",
  })
export const useFetchAllDepartments = () =>
  useQuery<any>(FETCH_ALL_DEPARTMENTS, {
    fetchPolicy: "network-only",
  })
export const useFetchDepartmentOptions = () =>
  useQuery<any>(FETCH_DEPARTMENT_OPTIONS, {
    fetchPolicy: "network-only",
  })
export const useFetchDepartmentTable = ({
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
  useQuery<any>(FETCH_DEPARTMENT_TABLE, {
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
export const useCreateDepartment = () => useMutation<any>(CREATE_DEPARTMENT)
export const useUpdateDepartment = () => useMutation<any>(UPDATE_DEPARTMENT)
export const useChangeDepartmentStatus = () =>
  useMutation<any>(CHANGE_DEPARTMENT_STATUS)
