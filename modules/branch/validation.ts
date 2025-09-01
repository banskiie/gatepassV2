import { z } from "zod"

export const BranchSchema = z.object({
  name: z.string().nonempty({ message: "Name is required." }).trim(),
  address: z.string().nonempty({ message: "Address is required." }).trim(),
})
