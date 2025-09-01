import { IVehicle } from "@/modules/vehicle/interfaces"
import { model, models, Schema } from "mongoose"

const Vehicle = new Schema<IVehicle>(
  {
    name: {
      type: String,
      required: true,
    },
    plateNumber: {
      type: String,
      required: true,
      unique: true,
    },
    description: {
      type: String,
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: "Department",
    },
    branch: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
    },
    approvers: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    isAvailable: {
      type: Boolean,
      required: true,
    },
    status: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
)

export default models.Vehicle || model<IVehicle>("Vehicle", Vehicle)
