import { Document } from "mongoose"
import { IUser } from "../user/interfaces"

export interface ILog {
  user: IUser
  action: string
  type: string
  ip: string
}
