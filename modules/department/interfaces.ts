import { Document } from "mongoose"

export interface IDepartment extends Document {
  name: string
  status: boolean
}

export interface IDepartmentInput extends Document {
  name: string
  status: boolean
}
