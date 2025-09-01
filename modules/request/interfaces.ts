import { Document } from "mongoose"

export interface IBranch extends Document {
  name: string
  address: string
  status: boolean
}
