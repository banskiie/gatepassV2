import { Document, ObjectId } from "mongoose"
import { IPageInfo, TPass, TRole } from "../shared/interfaces"
import { IBranch } from "../branch/interfaces"
import { IDepartment } from "../department/interfaces"
import { IVehicle } from "../vehicle/interfaces"

export interface IUser extends Document {
  _id: ObjectId
  firstName: string
  lastName: string
  username: string
  password: string
  contactNumber?: string
  branch: IBranch
  role: TRole
  canCreateForGuest: boolean
  email?: string
  sendEmailNotifs: boolean
  department: IDepartment
  approverType: TPass[]
  endorserType: TPass[]
  approverSubordinates?: IUser[]
  endorserSubordinates?: IUser[]
  approverVehicles?: IVehicle[]
  approvers: IUser[]
  endorsers: IUser[]
  status: boolean
}

export interface IUserInput extends Request {
  firstName: string
  lastName: string
  username: string
  password: string
  contactNumber?: string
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

export interface IUserNode {
  id: ObjectId
  firstName: string
  lastName: string
  username: string
  approverType: TPass[]
  endorserType: TPass[]
  role: TRole
  status: boolean
}

export interface IUserEdge {
  node: IUserNode
  cursor: string
}

export interface IUserConnection {
  edges: IUserEdge[]
  pageInfo: IPageInfo
}
