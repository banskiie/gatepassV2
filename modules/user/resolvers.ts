import { ObjectId } from "mongoose"
import userService from "./services"
import { IContext } from "../shared/interfaces"

const userResolvers = {
  Query: {
    fetchUser: async (_: any, { _id }: { _id: ObjectId }, ctx: IContext) => {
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
    fetchUsers: async (
      _: any,
      { status, limit }: { status: boolean; limit: number },
      ctx: IContext
    ) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      try {
        const filteredUsers = await userService.fetchAllUsersByStatusAndLimit(
          status,
          limit
        )
        if (!filteredUsers) throw new Error("No users found")
        return filteredUsers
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
  },
  Mutation: {
    createUser: async (_: any, { input }: { input: any }, ctx: IContext) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      try {
        const user = await userService.createUser(input)
        if (!user) throw new Error("Failed to create user")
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
      try {
        const user = await userService.updateUser(input._id, input)
        if (!user) throw new Error("Failed to update user")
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
      try {
        const user = await userService.changeUserStatus(_id, status)
        if (!user) throw new Error("Failed to change user status")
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
