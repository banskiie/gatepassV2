import { Passes, Roles } from "@/lib/enums"
import { IUser } from "@/modules/user/interfaces"
import { model, models, Schema } from "mongoose"

const User = new Schema<IUser>(
  {
    firstName: {
      type: String,
      required: true,
    },
    lastName: {
      type: String,
      required: true,
    },
    username: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    branch: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
    },
    role: {
      type: String,
      require: true,
      enum: {
        values: Object.values(Roles),
        message: "Select valid role.",
      },
    },
    contactNumber: {
      type: String,
      required: false,
    },
    canCreateForGuest: {
      type: Boolean,
      required: false,
      default: false,
    },
    email: {
      type: String,
      required: false,
    },
    sendEmailNotifs: {
      type: Boolean,
      default: true,
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: "Department",
      required: true,
    },
    approverType: [
      {
        type: String,
        enum: {
          values: Object.values(Passes),
          message: "Select valid pass type.",
        },
      },
    ],
    endorserType: [
      {
        type: String,
        enum: {
          values: Object.values(Passes),
          message: "Select valid pass type.",
        },
      },
    ],
    approvers: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    endorsers: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    status: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
)

export default models.User || model<IUser>("User", User)
