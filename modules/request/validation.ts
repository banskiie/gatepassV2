import { Passes, RequestStatuses } from "@/lib/enums"
import { z } from "zod"

export const RequestSchema = z.object({
  createdFor: z.string().nonempty("Created for is required").trim(),
  isGuest: z.boolean(),
  guestName: z.string().trim().optional(),
  gatepassType: z.array(z.enum(Passes)).min(1),
  isBusinessTrip: z.boolean(),
  startingBranch: z.string().nonempty("Starting branch is required").trim(),
  purpose: z
    .array(
      z.object({
        destination: z.string().nonempty("Destination is required").trim(),
        reason: z.string().nonempty("Reason is required").trim(),
      })
    )
    .min(1),
  items: z
    .array(
      z.object({
        name: z.string().trim().optional(),
        quantity: z.number().min(1),
        uom: z.string().trim().optional(),
        return: z.boolean(),
      })
    )
    .optional(),
  vehicle: z.string().optional(),
  expectedDeparture: z.date(),
  expectedReturn: z.date(),
  actualDeparture: z.date().optional(),
  actualReturn: z.date().optional(),
  approvedBy: z
    .array(
      z.object({
        user: z.string(),
        pass: z.string(),
      })
    )
    .optional(),
  endorsedBy: z
    .array(
      z.object({
        user: z.string(),
        pass: z.string(),
      })
    )
    .optional(),
  rejectedBy: z.string().optional(),
  requestStatus: z.enum(RequestStatuses),
})
