import { z } from "zod"

export const DepartmentSchema = z.object({
  name: z.string().nonempty({ message: "Name is required." }),
})
