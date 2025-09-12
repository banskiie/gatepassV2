import { Document, ObjectId } from "mongoose"
import { IPageInfo } from "../shared/interfaces"

export interface IBranch extends Document {
  _id: ObjectId
  name: string
  address: string
  status: boolean
}

export interface IBranchInput extends Request {
  _id?: ObjectId
  name: string
  address: string
  status: boolean
}

export interface IBranchEdge {
  node: IBranch
  cursor: string
}

export interface IBranchConnection {
  edges: IBranchEdge[]
  pageInfo: IPageInfo
}
