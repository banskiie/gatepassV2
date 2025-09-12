import { ObjectId } from "mongoose"
import userService from "./services"
import { IContext } from "../shared/interfaces"
import { events } from "@/lib/events"
import Log from "@/models/Log"

const userResolvers = {
  Query: {
    fetchUser: async (_: any, { _id }: { _id: string }, ctx: IContext) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      try {
        const user = await userService.fetchUserById(_id)
        if (!user) throw new Error("User not found")
        return user
      } catch (error) {
        console.error(error)
        throw new Error("Failed to fetch user")
      }
    },
    fetchUsers: async (_: any, __: any, ctx: IContext) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      try {
        const users = await userService.fetchAllUsers()
        if (!users) throw new Error("No users found")
        return users
      } catch (error: any) {
        console.error(error)
        throw new Error(error.toString())
      }
    },
    fetchUserOptions: async (_: any, __: any, ctx: IContext) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      try {
        const options = await userService.fetchUserOptions()
        if (!options) throw new Error("No user options found")
        return options
      } catch (error) {
        console.error(error)
        throw new Error("Failed to fetch user options")
      }
    },
    fetchApproverOptions: async (_: any, __: any, ctx: IContext) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      try {
        const options = await userService.fetchApproverOptions()
        if (!options) throw new Error("No approver options found")
        return options
      } catch (error) {
        console.error(error)
        throw new Error("Failed to fetch approver options")
      }
    },
    fetchEndorserOptions: async (_: any, __: any, ctx: IContext) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      try {
        const options = await userService.fetchEndorserOptions()
        if (!options) throw new Error("No endorser options found")
        return options
      } catch (error) {
        console.error(error)
        throw new Error("Failed to fetch endorser options")
      }
    },
    fetchVehicleApproverOptions: async (_: any, __: any, ctx: IContext) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      try {
        const options = await userService.fetchVehicleApproverOptions()
        if (!options) throw new Error("No vehicle approver options found")
        return options
      } catch (error) {
        console.error(error)
        throw new Error("Failed to fetch vehicle approver options")
      }
    },
    fetchUserTable: async (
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
        const userTable = await userService.fetchUserTable(params)
        if (!userTable) throw new Error("No user table data found")
        return userTable
      } catch (error) {
        console.error(error)
        throw new Error("Failed to fetch user table")
      }
    },
  },
  Mutation: {
    createUser: async (_: any, { input }: { input: any }, ctx: IContext) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      const sessionUser = ctx.session.user

      try {
        const user = await userService.createUser(input)
        if (!user) throw new Error("Failed to create user")
        await Log.create({
          user: sessionUser._id as unknown as ObjectId,
          action: `User created: ${user.firstName} ${user.lastName}.`,
        })
        return {
          ok: true,
          message: "User created successfully",
        }
      } catch (error) {
        console.error(error)
        throw new Error("Failed to create user")
      }
    },
    updateUser: async (_: any, { input }: { input: any }, ctx: IContext) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      const sessionUser = ctx.session.user

      try {
        const user = await userService.updateUser(input._id, input)
        if (!user) throw new Error("Failed to update user")
        await Log.create({
          user: sessionUser._id as unknown as ObjectId,
          action: `User updated: ${user.firstName} ${user.lastName}.`,
        })
        return {
          ok: true,
          message: "User updated successfully",
        }
      } catch (error) {
        console.error(error)
        throw new Error("Failed to update user")
      }
    },
    changeUserStatus: async (
      _: any,
      { _id, status }: { _id: ObjectId; status: boolean },
      ctx: IContext
    ) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      const sessionUser = ctx.session.user

      try {
        const user = await userService.changeUserStatus(_id, status)
        if (!user) throw new Error("Failed to change user status")
        await Log.create({
          user: sessionUser._id as unknown as ObjectId,
          action: `User status changed to ${status} successfully`,
        })
        return {
          ok: true,
          message: `User status changed to ${status} successfully`,
        }
      } catch (error) {
        console.error(error)
        throw new Error("Failed to change user status")
      }
    },
  },
}

export default userResolvers
