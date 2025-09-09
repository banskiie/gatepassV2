import { ObjectId } from "mongoose"
import requestService from "./services"
import { IContext } from "../shared/interfaces"
import { events } from "@/lib/events"

const requestResolvers = {
  Query: {
    fetchRequest: async (_: any, { _id }: { _id: ObjectId }, ctx: IContext) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      try {
        const request = await requestService.fetchRequestById(_id)
        if (!request) throw new Error("Request not found")
        return request
      } catch (error) {
        console.error(error)
        throw new Error("Failed to fetch request")
      }
    },
    fetchRequests: async (_: any, __: any, ctx: IContext) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      try {
        const requests = await requestService.fetchAllRequests()
        if (!requests) throw new Error("No requests found")
        return requests
      } catch (error) {
        console.error(error)
        throw new Error("Failed to fetch requests")
      }
    },
    fetchRequestTable: async (
      _: any,
      params: {
        userId?: string
        type?: "admin" | "hr" | "monitoring" | "self" | "approver" | "endorser"
        first?: number
        after?: string
        search?: string
        filter?: [
          { key: string; term: string; type: "TEXT" | "SELECT" | "DATE" }
        ]
        sort?: {
          key: string
          order: "ASC" | "DESC"
        }
      },
      ctx: IContext
    ) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      try {
        const requestTable = await requestService.fetchRequestTable(params)
        if (!requestTable) throw new Error("No request table data found")
        return requestTable
      } catch (error) {
        console.error(error)
        throw new Error("Failed to fetch request table")
      }
    },
  },
  Mutation: {
    createRequest: async (_: any, { input }: { input: any }, ctx: IContext) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      const isAdmin = ctx.session.user.role === "admin"
      try {
        const request = await requestService.createRequest({
          ...input,
          createdBy: ctx.session.user._id,
          requestStatus: isAdmin ? "approved" : "pending",
          approvedBy: isAdmin
            ? input.gatepassType.map((t: string) => ({
                pass: t,
                user: ctx.session.user._id,
              }))
            : [],
        })
        if (!request) throw new Error("Failed to create request")

        events.emit("update", {
          type: "REQUEST_UPDATE",
          payload: {
            refetch: true,
            message: `${ctx.session.user.firstName} ${
              ctx.session.user.lastName
            } created ${isAdmin ? "and approved" : ""} a request for ${
              request.isGuest
                ? request.guestName
                : `${request.createdFor?.firstName} ${request.createdFor?.lastName}`
            }.`,
            roles: ["admin", "hr"],
            receivers: [request.createdBy?._id, request.createdFor?._id],
          },
        })

        return {
          ok: true,
          message: "Request created successfully",
        }
      } catch (error) {
        console.error(error)
        throw new Error("Failed to create request")
      }
    },
    updateRequest: async (_: any, { input }: { input: any }, ctx: IContext) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      try {
        const request = await requestService.updateRequest(input._id, input)
        if (!request) throw new Error("Failed to update request")

        events.emit("update", {
          type: "REQUEST_UPDATE",
          payload: {
            refetch: true,
            message: `${ctx.session.user.firstName} ${ctx.session.user.lastName} updated a request: ${request.name}.`,
            roles: ["admin", "hr"],
            receivers: [],
          },
        })

        return {
          ok: true,
          message: "Request updated successfully",
        }
      } catch (error) {
        console.error(error)
        throw new Error("Failed to update request")
      }
    },
  },
}

export default requestResolvers
