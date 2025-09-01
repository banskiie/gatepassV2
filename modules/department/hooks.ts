import {
  FETCH_DEPARTMENT,
  FETCH_ALL_DEPARTMENTS,
  FETCH_DEPARTMENT_OPTIONS,
} from "./queries"
import { CREATE_DEPARTMENT, UPDATE_DEPARTMENT } from "./mutations"
import { useQuery, useMutation } from "@apollo/client/react"
import { ObjectId } from "mongoose"
import { IDepartmentInput } from "./interfaces"

export const useFetchDepartment = (_id: ObjectId) =>
  useQuery<Document>(FETCH_DEPARTMENT, {
    variables: { _id },
    skip: !_id,
    fetchPolicy: "network-only",
  })
export const useFetchAllDepartments = () =>
  useQuery<Document>(FETCH_ALL_DEPARTMENTS, {
    fetchPolicy: "network-only",
  })
export const useFetchDepartmentOptions = () =>
  useQuery<Document>(FETCH_DEPARTMENT_OPTIONS, {
    fetchPolicy: "network-only",
  })
export const useCreateDepartment = (input: IDepartmentInput) =>
  useMutation<Document>(CREATE_DEPARTMENT, { variables: { input } })
export const useUpdateDepartment = (input: IDepartmentInput) =>
  useMutation<Document>(UPDATE_DEPARTMENT, { variables: { input } })
