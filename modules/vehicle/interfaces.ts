import { Document } from "mongoose"
import { IBranch } from "../branch/interfaces"
import { IDepartment } from "../department/interfaces"
import { IUser } from "../user/interfaces"

export interface IVehicle extends Document {
  name: string
  plateNumber: string
  description?: string
  department: IDepartment
  branch: IBranch
  approvers: IUser[]
  isAvailable: boolean
  status: boolean
}
