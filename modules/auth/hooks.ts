import { CHANGE_PASSWORD } from "./mutations"
import { useMutation } from "@apollo/client/react"
import { ObjectId } from "mongoose"

export const useChangePassword = () =>
  useMutation<Document & any>(CHANGE_PASSWORD)
