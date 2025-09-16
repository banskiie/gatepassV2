import { Passes, Roles } from "@/lib/enums"
import { z } from "zod"

export const UserSchema = z.object({
  firstName: z.string().nonempty({ message: "First Name is required." }).trim(),
  lastName: z.string().nonempty({ message: "Last Name is required." }).trim(),
  username: z
    .string()
    .min(4, { message: "Username must be at least 4 characters." })
    .trim(),
  contactNumber: z
    .string()
    .optional()
    .refine((val) => !val || /^\d{10}$/.test(val), {
      message: "Contact Number must be exactly 10 digits.",
    }),
  branch: z.string().nonempty({ message: "Branch is required." }).trim(),
  role: z.enum(Roles).nonoptional("Please select a role."),
  canCreateForGuest: z.boolean(),
  email: z.string().trim().optional(),
  sendEmailNotifs: z.boolean(),
  department: z
    .string()
    .nonempty({ message: "Department is required." })
    .trim(),
  approverType: z.array(z.enum(Passes)),
  endorserType: z.array(z.enum(Passes)),
  approvers: z
    .array(z.string())
    .max(20, { message: "Maximum of 20 approvers allowed." }),
  endorsers: z
    .array(z.string())
    .max(20, { message: "Maximum of 20 endorsers allowed." }),
})
