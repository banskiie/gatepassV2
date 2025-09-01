import { Document, ObjectId } from "mongoose"
import { TPass, TRole } from "../shared/interfaces"
import { IBranch } from "../branch/interfaces"
import { IDepartment } from "../department/interfaces"

export interface IUser extends Document {
  firstName: string
  lastName: string
  username: string
  password: string
  branch: IBranch
  role: TRole
  canCreateForGuest: boolean
  email?: string
  sendEmailNotifs: boolean
  department: IDepartment
  approverType: TPass[]
  endorserType: TPass[]
  approvers: IUser[]
  endorsers: IUser[]
  status: boolean
}

export interface IUserInput extends Request {
  firstName: string
  lastName: string
  username: string
  password: string
  branch: ObjectId
  role: TRole
  canCreateForGuest: boolean
  email?: string
  sendEmailNotifs: boolean
  department: ObjectId
  approverType: TPass[]
  endorserType: TPass[]
  approvers: ObjectId[]
  endorsers: ObjectId[]
  status: boolean
}
