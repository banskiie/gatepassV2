import { Passes, RequestStatuses } from "@/lib/enums"
import { IRequest } from "@/modules/request/interfaces"
import { model, models, Schema } from "mongoose"

const Request = new Schema<IRequest>(
  {
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    createdFor: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
    isGuest: { type: Boolean, default: false },
    guestName: { type: String, required: false },
    gatepassType: [{ type: String, enum: Passes }],
    isBusinessTrip: { type: Boolean, default: false },
    startingBranch: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      required: true,
    },
    purposes: [
      {
        destination: { type: String, required: true },
        reason: { type: String, required: true },
      },
    ],
    items: [
      {
        name: { type: String, required: false },
        quantity: { type: Number, required: false },
        uom: { type: String, required: false },
        return: { type: Boolean, default: false },
      },
    ],
    vehicle: { type: Schema.Types.ObjectId, ref: "Vehicle", required: false },
    expectedDeparture: { type: Date, required: true },
    expectedReturn: { type: Date },
    actualDeparture: { type: Date },
    actualReturn: { type: Date },
    approvedBy: [
      {
        user: { type: Schema.Types.ObjectId, ref: "User", required: true },
        pass: { type: String, enum: Passes, required: true },
      },
    ],
    endorsedBy: [
      {
        user: { type: Schema.Types.ObjectId, ref: "User", required: true },
        pass: { type: String, enum: Passes, required: true },
      },
    ],
    rejectedBy: { type: Schema.Types.ObjectId, ref: "User" },
    requestStatus: {
      type: String,
      enum: RequestStatuses,
      default: "pending",
    },
  },
  { timestamps: true }
)

export default models.Request || model<IRequest>("Request", Request)
