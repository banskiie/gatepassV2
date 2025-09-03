import { ObjectId } from "mongoose"
import vehicleService from "./services"
import { IContext } from "../shared/interfaces"
import { events } from "@/lib/events"

const vehicleResolvers = {
  Query: {
    fetchVehicle: async (_: any, { _id }: { _id: ObjectId }, ctx: IContext) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      try {
        const vehicle = await vehicleService.fetchVehicleById(_id)
        if (!vehicle) throw new Error("Vehicle not found")
        return vehicle
      } catch (error) {
        console.error(error)
        throw new Error("Failed to fetch vehicle")
      }
    },
    fetchVehicles: async (_: any, __: any, ctx: IContext) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      try {
        const vehicles = await vehicleService.fetchAllVehicles()
        if (!vehicles) throw new Error("No vehicles found")
        return vehicles
      } catch (error) {
        console.error(error)
        throw new Error("Failed to fetch vehicles")
      }
    },
    fetchVehicleOptions: async (_: any, __: any, ctx: IContext) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      try {
        const options = await vehicleService.fetchVehicleOptions()
        if (!options) throw new Error("No vehicle options found")
        return options
      } catch (error) {
        console.error(error)
        throw new Error("Failed to fetch vehicle options")
      }
    },
    fetchVehicleTable: async (
      _: any,
      params: {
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
        const vehicleTable = await vehicleService.fetchVehicleTable(params)
        if (!vehicleTable) throw new Error("No vehicle table data found")
        return vehicleTable
      } catch (error) {
        console.error(error)
        throw new Error("Failed to fetch vehicle table")
      }
    },
  },
  Mutation: {
    createVehicle: async (_: any, { input }: { input: any }, ctx: IContext) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      try {
        const vehicle = await vehicleService.createVehicle(input)
        if (!vehicle) throw new Error("Failed to create vehicle")

        // Push event
        events.emit("update", {
          type: "VEHICLE_UPDATE",
          payload: {
            refetch: true,
            message: `${ctx.session.user.firstName} ${ctx.session.user.lastName} created a vehicle: ${vehicle.name}.`,
            roles: ["admin", "hr"],
            receivers: [],
          },
        })

        return {
          ok: true,
          message: "Vehicle created successfully",
        }
      } catch (error) {
        console.error(error)
        throw new Error("Failed to create vehicle")
      }
    },
    updateVehicle: async (_: any, { input }: { input: any }, ctx: IContext) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      try {
        const vehicle = await vehicleService.updateVehicle(input._id, input)
        if (!vehicle) throw new Error("Failed to update vehicle")

        events.emit("update", {
          type: "VEHICLE_UPDATE",
          payload: {
            refetch: true,
            message: `${ctx.session.user.firstName} ${ctx.session.user.lastName} updated a vehicle: ${vehicle.name}.`,
            roles: ["admin", "hr"],
            receivers: [],
          },
        })

        return {
          ok: true,
          message: "Vehicle updated successfully",
        }
      } catch (error) {
        console.error(error)
        throw new Error("Failed to update vehicle")
      }
    },
    changeVehicleStatus: async (
      _: any,
      { _id, status }: { _id: ObjectId; status: boolean },
      ctx: IContext
    ) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      try {
        const vehicle = await vehicleService.changeVehicleStatus(_id, status)
        if (!vehicle) throw new Error("Failed to change vehicle status")

        events.emit("update", {
          type: "VEHICLE_UPDATE",
          payload: {
            refetch: true,
            message: `${ctx.session.user.firstName} ${ctx.session.user.lastName} updated a vehicle: ${vehicle.name}.`,
            roles: ["admin", "hr"],
            receivers: [],
          },
        })

        return {
          ok: true,
          message: `Vehicle status changed to ${status} successfully`,
        }
      } catch (error) {
        console.error(error)
        throw new Error("Failed to change vehicle status")
      }
    },
  },
}

export default vehicleResolvers
