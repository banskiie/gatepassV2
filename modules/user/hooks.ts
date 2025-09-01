import { FETCH_USER, FETCH_ALL_USERS, FETCH_USER_OPTIONS } from "./queries"
import { CREATE_USER, UPDATE_USER } from "./mutations"
import { useQuery, useMutation, useLazyQuery } from "@apollo/client/react"
import { ObjectId } from "mongoose"
import { IUserInput } from "./interfaces"

export const useFetchUser = (_id: ObjectId) =>
  useQuery<Document>(FETCH_USER, {
    variables: { _id },
    skip: !_id,
    fetchPolicy: "network-only",
  })
export const useFetchAllUsers = () =>
  useQuery<Document>(FETCH_ALL_USERS, {
    fetchPolicy: "network-only",
  })
export const useFetchUserOptions = () =>
  useQuery<Document>(FETCH_USER_OPTIONS, {
    fetchPolicy: "network-only",
  })
export const useCreateUser = (input: IUserInput) =>
  useMutation<Document>(CREATE_USER, { variables: { input } })
export const useUpdateUser = (input: IUserInput) =>
  useMutation<Document>(UPDATE_USER, { variables: { input } })

export const useFetchAllUserByClick = () =>
  useLazyQuery<Document>(FETCH_ALL_USERS, {
    fetchPolicy: "network-only",
  })
