import { Document, ObjectId } from "mongoose"
import { IPageInfo } from "../shared/interfaces"

export interface IDepartment extends Document {
  _id: ObjectId
  name: string
  status: boolean
}

export interface IDepartmentInput extends Request {
  _id?: ObjectId
  name: string
  status: boolean
}

export interface IDepartmentEdge {
  node: IDepartment
  cursor: string
}

export interface IDepartmentConnection {
  edges: IDepartmentEdge[]
  pageInfo: IPageInfo
}
