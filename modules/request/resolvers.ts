import { ObjectId } from "mongoose"
import requestService from "./services"
import { IContext, TPass } from "../shared/interfaces"
import { events } from "@/lib/events"
import { IUser } from "../user/interfaces"
import { IVehicle } from "../vehicle/interfaces"
import userService from "../user/services"
import User from "@/models/User"
import { IRequest } from "./interfaces"
import Log from "@/models/Log"
import Branch from "@/models/Branch"
import yeastar from "@/lib/yeastar"
import { transporter } from "@/lib/jobs"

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
    fetchActiveRequestsWithVehicles: async (_: any, __: any, ctx: IContext) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      try {
        const requests = await requestService.fetchActiveRequestsWithVehicles()
        if (!requests) throw new Error("No active requests with vehicles found")
        return requests
      } catch (error) {
        console.error(error)
        throw new Error("Failed to fetch active requests with vehicles")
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
    fetchPendingCountByUser: async (
      _: any,
      { _id }: { _id: ObjectId },
      ctx: IContext
    ) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      try {
        const pendingCount = await requestService.fetchPendingCountByUser(_id)
        if (!pendingCount) throw new Error("No pending count found")
        return pendingCount
      } catch (error) {
        console.error(error)
        throw new Error("Failed to fetch pending count")
      }
    },
  },
  Mutation: {
    createRequest: async (_: any, { input }: { input: any }, ctx: IContext) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      const user = ctx.session.user
      const isAdmin = user.role === "admin"
      try {
        const { gatepassType, createdFor, vehicle } = input
        const {
          approverType,
          endorserSubordinates,
          approverSubordinates,
          approverVehicles,
        } = ctx.session.user

        const createdForUser = (await userService.fetchUserById(
          createdFor
        )) as IUser
        const createdByUser = (await userService.fetchUserById(
          ctx.session.user._id.toString()
        )) as IUser

        const hasEndorser =
          createdForUser?.endorsers?.length || createdByUser?.endorsers?.length

        const autoItineraryEndorsed = !!(
          hasEndorser &&
          gatepassType.includes("itinerary") &&
          user?.endorserType.includes("itinerary") &&
          endorserSubordinates?.some(
            (sub: IUser) =>
              sub._id.toString() === createdForUser?._id.toString() ||
              sub._id.toString() === createdByUser?._id.toString()
          )
        )

        const autoItineraryApproved = !!(
          gatepassType.includes("itinerary") &&
          approverType.includes("itinerary") &&
          approverSubordinates?.some(
            (sub: IUser) =>
              sub._id.toString() === createdForUser?._id.toString() ||
              sub._id.toString() === createdByUser?._id.toString()
          )
        )

        const autoVehicleApproved = !!(
          vehicle &&
          gatepassType.includes("vehicle") &&
          approverType.includes("vehicle") &&
          approverVehicles?.some((v: IVehicle) => v._id.toString() === vehicle)
        )

        const autoApprovedByList = [
          ...(autoItineraryApproved
            ? [{ user: user._id, pass: "itinerary" }]
            : []),
          ...(autoVehicleApproved ? [{ user: user._id, pass: "vehicle" }] : []),
        ]

        const autoEndorsedByList = [
          ...(autoItineraryEndorsed
            ? [{ user: user._id, pass: "itinerary" }]
            : []),
        ]

        const requestStatusCheck = !!(
          isAdmin || autoApprovedByList.length === gatepassType.length
        )
          ? "approved"
          : autoEndorsedByList.length
          ? "endorsed"
          : "pending"

        const approvers = await requestService.fetchApproverList({
          gatepassType,
          createdBy: createdByUser._id,
          createdFor: createdForUser._id,
          vehicle,
        })

        const endorsers = await requestService.fetchEndorserList({
          createdBy: createdByUser._id,
          createdFor: createdForUser._id,
        })

        const request = await requestService.createRequest({
          ...input,
          createdBy: user._id,
          requestStatus: requestStatusCheck,
          approvedBy: isAdmin
            ? input.gatepassType.map((t: string) => ({
                pass: t,
                user: user._id,
              }))
            : autoApprovedByList,
          endorsedBy: autoEndorsedByList,
        })
        if (!request) throw new Error("Failed to create request")

        await Log.create({
          user: user._id as unknown as ObjectId,
          action: `Request created ${
            isAdmin ? "and approved as admin" : ""
          }: Gatepass request for ${
            request.isGuest
              ? request.guestName
              : `${request.createdFor?.firstName} ${request.createdFor?.lastName}`
          }.`,
        })

        if (user?.role !== "admin") {
          const approversContactNo = await Promise.all(
            approvers.map(async (a: any) => {
              const user = await userService.fetchUserById(a._id.toString())
              return user?.contactNumber
            })
          )
          const endorsersContactNo = await Promise.all(
            endorsers.map(async (a: any) => {
              const user = await userService.fetchUserById(a._id.toString())
              return user?.contactNumber
            })
          )

          const contactNumbers = [
            ...approversContactNo,
            ...endorsersContactNo,
          ].filter((number) => number && number.length >= 10)

          if (contactNumbers.length > 0)
            yeastar.sendSMS({
              destination: contactNumbers,
              content: `C-ONE GATEPASS: A new gatepass request has been created for ${
                request.isGuest
                  ? request.guestName
                  : `${request.createdFor?.firstName} ${request.createdFor?.lastName}`
              } (${request.gatepassType.join(" and ")}${
                request.vehicle ? `, Vehicle: ${request.vehicle.name}` : ""
              }). Please log in to the Gatepass System to review and take action. This is an automated notification.`,
            })

          // Collect emails from approvers and endorsers
          const approversEmails = await Promise.all(
            approvers.map(async (a: any) => {
              const user = await userService.fetchUserById(a._id.toString())
              return user?.email
            })
          )
          const endorsersEmails = await Promise.all(
            endorsers.map(async (a: any) => {
              const user = await userService.fetchUserById(a._id.toString())
              return user?.email
            })
          )

          const emailRecipients = [
            ...approversEmails,
            ...endorsersEmails,
          ].filter((email) => !!email)

          if (emailRecipients.length > 0)
            transporter.sendMail({
              from: `"C-ONE Gatepass Notification" <development@c-one.ph>`,
              to: emailRecipients,
              subject: "🚀 New Gatepass Request",
              html: `
              <div style="font-family: Arial, sans-serif; color: #222;">
              <h2 style="color: #1976d2; margin-bottom: 0.5em;">🚀 New Gatepass Request</h2>
              <p>
                <strong>For:</strong>
                ${
                  request.isGuest
                    ? request.guestName
                    : `${request.createdFor?.firstName} ${request.createdFor?.lastName}`
                }
              </p>
              <p>
                <strong>Gatepass Type:</strong>
                ${request.gatepassType
                  .map((t: string) => t.charAt(0).toUpperCase() + t.slice(1))
                  .join(" and ")}
                ${
                  request.vehicle
                    ? `<br/><strong>Vehicle:</strong> ${request.vehicle.name}`
                    : ""
                }
              </p>
              <p>
                Please <a href="http://192.168.10.99:32319" style="color: #1976d2; text-decoration: underline;">log in to the Gatepass System</a> to review and take action.
              </p>
              <hr style="margin: 2em 0; border: none; border-top: 1px solid #eee;">
              <small style="color: #888;">This is an automated notification. Please do not reply to this email.</small>
              </div>
            `,
              text: `C-ONE GATEPASS: A new gatepass request has been created for ${
                request.isGuest
                  ? request.guestName
                  : `${request.createdFor?.firstName} ${request.createdFor?.lastName}`
              } (${request.gatepassType.join(" and ")}${
                request.vehicle ? `, Vehicle: ${request.vehicle.name}` : ""
              }). Please log in to the Gatepass System to review and take action. This is an automated notification.`,
            })
        }

        events.emit("update", {
          type: "REQUEST_UPDATE",
          payload: {
            refetch: true,
            message: `${user.firstName} ${user.lastName} created ${
              isAdmin ? "and approved" : ""
            } a request from ${
              request.isGuest
                ? request.guestName
                : `${request.createdFor?.firstName} ${request.createdFor?.lastName}`
            }.`,
            roles: ["admin", "hr"],
            receivers: [
              request.createdBy?._id,
              request.createdFor?._id,
              ...approvers,
              ...endorsers,
            ],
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
      const user = ctx.session.user
      const isAdmin = user.role === "admin"
      const isHR = user.role === "hr"

      try {
        const oldRequest = await requestService.fetchRequestById(input._id)
        if (!oldRequest) throw new Error("Request not found")
        const request = await requestService.updateRequest(input._id, {
          ...input,
          requestStatus: !!(isAdmin || isHR)
            ? oldRequest.requestStatus
            : oldRequest.requestStatus === "endorsed"
            ? "endorsed"
            : "pending",
          approvedBy: !!(isAdmin || isHR) ? oldRequest.approvedBy : [],
          endorsedBy: !!(isAdmin || isHR) ? oldRequest.endorsedBy : [],
          rejectedBy: !!(isAdmin || isHR) ? oldRequest.rejectedBy : null,
        })
        if (!request) throw new Error("Failed to update request")

        await Log.create({
          user: user._id as unknown as ObjectId,
          action: `Request updated: Gatepass request for ${
            request.isGuest
              ? request.guestName
              : `${request.createdFor?.firstName} ${request.createdFor?.lastName}`
          }.`,
        })

        events.emit("update", {
          type: "REQUEST_UPDATE",
          payload: {
            refetch: true,
            message: `${user.firstName} ${
              user.lastName
            } updated a request from ${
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
          message: "Request updated successfully",
        }
      } catch (error) {
        console.error(error)
        throw new Error("Failed to update request")
      }
    },
    approveRequest: async (
      _: any,
      { _id }: { _id: ObjectId },
      ctx: IContext
    ) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      const user = ctx.session.user
      const isAdmin = user.role === "admin" || user.role === "hr"

      try {
        const oldRequest = await requestService.fetchRequestById(_id)
        if (!oldRequest) throw new Error("Request not found")
        const { gatepassType, approvedBy } = oldRequest

        const missingGatepassTypes = gatepassType.filter(
          (type: TPass) =>
            !approvedBy.some((approver: any) => approver.pass === type)
        )

        const isItineraryApproved = !!(
          missingGatepassTypes.includes("itinerary") &&
          user?.approverType.includes("itinerary") &&
          user?.approverSubordinates?.find(
            (s: IUser) =>
              s._id === oldRequest?.createdBy?._id.toString() ||
              s._id === oldRequest?.createdFor?._id.toString()
          )
        )

        const isVehicleApproved = !!(
          oldRequest?.vehicle &&
          missingGatepassTypes.includes("vehicle") &&
          user?.approverType.includes("vehicle") &&
          user?.approverVehicles?.some(
            (v: IVehicle) =>
              v._id.toString() === oldRequest?.vehicle?._id.toString()
          )
        )

        const isEmergencyApproved = !!(
          missingGatepassTypes.includes("emergency") &&
          user?.approverType.includes("emergency")
        )

        const isSickLeaveApproved = !!(
          missingGatepassTypes.includes("sick_leave") &&
          user?.approverType.includes("sick_leave")
        )

        const approvers = await requestService.fetchApproverList({
          gatepassType,
          createdBy: oldRequest.createdBy._id,
          createdFor: oldRequest.createdFor._id,
          vehicle: oldRequest?.vehicle,
        })

        const approvedByList = isAdmin
          ? // If admin, add all missing gatepass types as approved
            [
              ...approvedBy,
              ...missingGatepassTypes.map((t: TPass) => ({
                pass: t,
                user: user._id,
              })),
            ]
          : [
              ...approvedBy,
              ...(isItineraryApproved
                ? [
                    {
                      pass: "itinerary",
                      user: user._id,
                    },
                  ]
                : []),
              ...(isVehicleApproved
                ? [
                    {
                      pass: "vehicle",
                      user: user._id,
                    },
                  ]
                : []),
              ...(isEmergencyApproved
                ? [
                    {
                      pass: "emergency",
                      user: user._id,
                    },
                  ]
                : []),
              ...(isSickLeaveApproved
                ? [
                    {
                      pass: "sick_leave",
                      user: user._id,
                    },
                  ]
                : []),
            ]

        const requestStatusCheck = !!(
          isAdmin || approvedByList.length === gatepassType.length
        )
          ? "approved"
          : oldRequest.requestStatus === "endorsed"
          ? "endorsed"
          : "pending"

        const request = await requestService.updateRequest(_id, {
          requestStatus: requestStatusCheck,
          approvedBy: approvedByList,
          rejectedBy: isAdmin ? null : oldRequest?.rejectedBy,
        })
        if (!request) throw new Error("Failed to update request")

        await Log.create({
          user: user._id as unknown as ObjectId,
          action: `Approved a request from ${
            request.isGuest
              ? request.guestName
              : `${request.createdFor?.firstName} ${request.createdFor?.lastName}`
          }.`,
        })

        events.emit("update", {
          type: "REQUEST_UPDATE",
          payload: {
            refetch: true,
            message: `${user.firstName} ${
              user.lastName
            } approved a request from ${
              request.isGuest
                ? request.guestName
                : `${request.createdFor?.firstName} ${request.createdFor?.lastName}`
            }.`,
            roles: ["admin", "hr"],
            receivers: [
              request.createdBy?._id,
              request.createdFor?._id,
              ...approvers,
              ...(request.requestStatus === "approved"
                ? await User.find({
                    role: "monitoring",
                    branch: request.startingBranch._id,
                  }).distinct("_id")
                : []),
            ],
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
    endorseRequest: async (
      _: any,
      { _id }: { _id: ObjectId },
      ctx: IContext
    ) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      const user = ctx.session.user
      try {
        const request = await requestService.updateRequest(_id, {
          requestStatus: "endorsed",
          endorsedBy: [{ pass: "itinerary", user: ctx.session.user._id }],
        })
        if (!request) throw new Error("Failed to update request")
        const approvers = await requestService.fetchApproverList({
          gatepassType: request.gatepassType,
          createdBy: request.createdBy._id,
          createdFor: request.createdFor._id,
          vehicle: request?.vehicle,
        })

        await Log.create({
          user: user._id as unknown as ObjectId,
          action: `Endorsed a request from ${
            request.isGuest
              ? request.guestName
              : `${request.createdFor?.firstName} ${request.createdFor?.lastName}`
          }.`,
        })

        events.emit("update", {
          type: "REQUEST_UPDATE",
          payload: {
            refetch: true,
            message: `${ctx.session.user.firstName} ${
              ctx.session.user.lastName
            } endorsed a request from ${
              request.isGuest
                ? request.guestName
                : `${request.createdFor?.firstName} ${request.createdFor?.lastName}`
            }.`,
            roles: ["admin", "hr"],
            receivers: [
              request.createdBy?._id,
              request.createdFor?._id,
              ...approvers,
            ],
          },
        })

        return {
          ok: true,
          message: "Request endorsed successfully",
        }
      } catch (error) {
        console.error(error)
        throw new Error("Failed to update request")
      }
    },
    rejectRequest: async (
      _: any,
      { _id }: { _id: ObjectId },
      ctx: IContext
    ) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      const user = ctx.session.user
      try {
        const request = await requestService.updateRequest(_id, {
          approvedBy: [],
          requestStatus: "rejected",
          rejectedBy: ctx.session.user._id,
        })
        if (!request) throw new Error("Failed to update request")

        await Log.create({
          user: user._id as unknown as ObjectId,
          action: `Rejected a request from ${
            request.isGuest
              ? request.guestName
              : `${request.createdFor?.firstName} ${request.createdFor?.lastName}`
          }.`,
        })

        events.emit("update", {
          type: "REQUEST_UPDATE",
          payload: {
            refetch: true,
            message: `${ctx.session.user.firstName} ${
              ctx.session.user.lastName
            } rejected a request from ${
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
          message: "Request updated successfully",
        }
      } catch (error) {
        console.error(error)
        throw new Error("Failed to update request")
      }
    },
    departRequest: async (
      _: any,
      { _id }: { _id: ObjectId },
      ctx: IContext
    ) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      const user = ctx.session.user
      try {
        const request = await requestService.updateRequest(_id, {
          requestStatus: "departed",
          actualDeparture: new Date(),
        })
        if (!request) throw new Error("Failed to update request")

        await Log.create({
          user: user._id as unknown as ObjectId,
          action: `Departed a request from ${
            request.isGuest
              ? request.guestName
              : `${request.createdFor?.firstName} ${request.createdFor?.lastName}`
          } from ${request.startingBranch?.name}.`,
        })

        events.emit("update", {
          type: "REQUEST_UPDATE",
          payload: {
            refetch: true,
            message: `${
              request.isGuest
                ? request.guestName
                : `${request.createdFor?.firstName} ${request.createdFor?.lastName}`
            } departed from ${request.startingBranch?.name}.`,
            roles: ["admin", "hr", "monitoring"],
            receivers: [
              request.createdBy?._id,
              request.createdFor?._id,
              ctx.session.user._id,
            ],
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
    returnRequest: async (
      _: any,
      { _id }: { _id: ObjectId },
      ctx: IContext
    ) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      const user: any = ctx.session.user
      try {
        const request = await requestService.updateRequest(_id, {
          requestStatus: "completed",
          actualReturn: new Date(),
        })
        if (!request) throw new Error("Failed to update request")

        await Log.create({
          user: user._id as unknown as ObjectId,
          action: `Completed a request from ${
            request.isGuest
              ? request.guestName
              : `${request.createdFor?.firstName} ${request.createdFor?.lastName}`
          } by ${user?.firstName} ${user?.lastName}.`,
        })
        events.emit("update", {
          type: "REQUEST_UPDATE",
          payload: {
            refetch: true,
            message: `${
              request.isGuest
                ? request.guestName
                : `${request.createdFor?.firstName} ${request.createdFor?.lastName}`
            } returned by ${user?.firstName} ${user?.lastName}.`,
            roles: ["admin", "hr", "monitoring"],
            receivers: [
              request.createdBy?._id,
              request.createdFor?._id,
              ctx.session.user._id,
            ],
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
