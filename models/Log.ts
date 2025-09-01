import { NotificationTypes } from "@/lib/enums"
import { ILog } from "@/modules/log/interfaces"
import { Schema, model, models } from "mongoose"

const Log = new Schema<ILog>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required."],
    },
    action: {
      type: String,
      required: [true, "Description is required."],
    },
    type: {
      type: String,
      require: true,
      enum: {
        values: Object.values(NotificationTypes),
        message: "Select valid log type.",
      },
    },
    ip: {
      type: String,
      require: true,
    },
  },
  { timestamps: true }
)

export default models.Log || model<ILog>("Log", Log)
