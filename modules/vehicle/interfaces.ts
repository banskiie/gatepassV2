import { Document, ObjectId } from "mongoose"
import { IBranch } from "../branch/interfaces"
import { IDepartment } from "../department/interfaces"
import { IUser } from "../user/interfaces"
import { IPageInfo } from "../shared/interfaces"

export interface IVehicle extends Document {
  _id: ObjectId
  name: string
  plateNumber: string
  description?: string
  department: IDepartment
  branch: IBranch
  approvers: IUser[]
  isAvailable: boolean
  status: boolean
}

export interface IVehicleInput extends Document {
  name: string
  plateNumber: string
  description?: string
  department: ObjectId
  branch: ObjectId
  approvers: ObjectId[]
  isAvailable: boolean
  status: boolean
}

export interface IVehicleEdge {
  node: IVehicle
  cursor: string
}

export interface IVehicleConnection {
  edges: IVehicleEdge[]
  pageInfo: IPageInfo
}
