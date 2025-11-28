import { Passes } from "@/lib/enums"
import { z } from "zod"

export const RequestSchema = z
  .object({
    createdFor: z.string().trim().optional(),
    isGuest: z.boolean(),
    guestName: z.string().trim().optional(),
    gatepassType: z.array(z.enum(Passes)).min(1),
    hasItems: z.boolean(), // Extra field to indicate if there are items to be carried
    hasVehicle: z.boolean(), // Extra field to indicate if a vehicle will be used
    isBusinessTrip: z.boolean(),
    startingBranch: z.string().nonempty("Starting branch is required").trim(),
    purposes: z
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
    vehicle: z.string().optional().nullable(),
    expectedDeparture: z.date({ error: "Invalid departure date" }),
    expectedReturn: z.date({ error: "Invalid return date" }),
  })
  .superRefine((data, ctx) => {
    if (data.expectedDeparture && data.expectedReturn) {
      if (data.expectedReturn < data.expectedDeparture) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Return date cannot be before departure date",
          path: ["expectedReturn"],
        })
      }
      if (data.expectedDeparture > data.expectedReturn) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Departure date cannot be after return date",
          path: ["expectedDeparture"],
        })
      }
    }
    if (data.items && data?.items.length) {
      data.items.forEach((item, idx) => {
        if (!item.name || item.name.trim() === "") {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Required",
            path: ["items", idx, "name"],
          })
        }
        if (!item.uom || item.uom.trim() === "") {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Required",
            path: ["items", idx, "uom"],
          })
        }
        if (typeof item.quantity !== "number" || item.quantity < 1) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Quantity must be at least 1",
            path: ["items", idx, "quantity"],
          })
        }
      })
    }
  })
