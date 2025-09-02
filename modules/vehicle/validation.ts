import { z } from "zod"

export const VehicleSchema = z.object({
  name: z.string().nonempty({ message: "Name is required." }).trim(),
  plateNumber: z
    .string()
    .nonempty({ message: "Plate number is required." })
    .trim(),
  description: z.string().trim().optional(),
  department: z
    .string()
    .nonempty({ message: "Department is required." })
    .trim(),
  branch: z.string().nonempty({ message: "Branch is required." }).trim(),
  approvers: z.array(z.string()),
  isAvailable: z.boolean(),
  status: z.boolean(),
})
