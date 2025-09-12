import { Document, ObjectId } from "mongoose"
import { IUser } from "../user/interfaces"
import { IPageInfo, TPass, TRequestStatus } from "../shared/interfaces"
import { IBranch } from "../branch/interfaces"
import { IVehicle } from "../vehicle/interfaces"

interface IPurpose {
  destination: string
  reason: string
}

interface IPurposeInput {
  destination: string
  reason: string
}

interface IItem {
  name: string
  quantity: number
  uom: string
  return: boolean
}

interface IItemInput {
  name: string
  quantity: number
  uom: string
  return: boolean
}

interface IChecker {
  user: IUser
  pass: TPass
}

interface ICheckerInput {
  user: ObjectId
  pass: TPass
}

export interface IRequest extends Document {
  _id: ObjectId
  createdBy: IUser
  createdFor: IUser
  isGuest: boolean
  guestName: string
  gatepassType: TPass[]
  isBusinessTrip: boolean
  startingBranch: IBranch
  purposes: IPurpose[]
  items?: IItem[]
  vehicle?: IVehicle
  expectedDeparture: Date
  expectedReturn: Date
  actualDeparture: Date
  actualReturn: Date
  approvedBy: IChecker[]
  endorsedBy: IChecker[]
  rejectedBy: IUser
  pendingApprovers?: IUser[]
  pendingEndorsers?: IUser[]
  requestStatus: TRequestStatus
}

export interface IRequestInput extends Request {
  createdBy: ObjectId
  createdFor: ObjectId
  isGuest: boolean
  guestName: string
  gatepassType: TPass[]
  isBusinessTrip: boolean
  startingBranch: ObjectId
  purposes: IPurposeInput[]
  items?: IItemInput[]
  vehicle?: ObjectId
  expectedDeparture: Date
  expectedReturn?: Date
  actualDeparture: Date
  actualReturn: Date
  approvedBy: ICheckerInput[]
  endorsedBy: ICheckerInput[]
  rejectedBy: ObjectId
  requestStatus: TRequestStatus
}

export interface IRequestEdge {
  node: IRequest
  cursor: string
}

export interface IRequestConnection {
  edges: IRequestEdge[]
  pageInfo: IPageInfo
}
