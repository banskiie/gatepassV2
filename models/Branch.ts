import { IBranch } from "@/modules/branch/interfaces"
import { model, models, Schema } from "mongoose"

const Branch = new Schema<IBranch>(
  {
    name: { type: String, required: true },
    address: { type: String, required: true },
    status: { type: Boolean, default: true },
  },
  { timestamps: true }
)

export default models.Branch || model<IBranch>("Branch", Branch)
