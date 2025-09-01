import { IDepartment } from "@/modules/department/interfaces"
import { model, models, Schema } from "mongoose"

const Department = new Schema<IDepartment>(
  {
    name: { type: String, required: true },
    status: { type: Boolean, default: true },
  },
  { timestamps: true }
)

export default models.Department || model<IDepartment>("Department", Department)
