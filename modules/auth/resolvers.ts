import { ObjectId } from "mongoose"
import authService from "./services"
import { IContext } from "../shared/interfaces"

const authResolvers = {
  Mutation: {
    loginUser: async (
      _: any,
      { username, password }: { username: string; password: string }
    ) => {
      try {
        const user = await authService.loginUser(username, password)
        if (!user) throw new Error("Invalid credentials")
        return {
          ok: true,
          message: "Login successful",
          user,
        }
      } catch (error) {
        console.error(error)
        throw new Error("Failed to login user")
      }
    },
    changePassword: async (
      _: any,
      { _id, newPassword }: { _id: ObjectId; newPassword: string },
      ctx: IContext
    ) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      try {
        const result = await authService.changePassword(_id, newPassword)
        if (!result) throw new Error("Failed to change password")
        return {
          ok: true,
          message: "Password change successfully",
        }
      } catch (error) {
        console.error(error)
        throw new Error("Failed to change password")
      }
    },
  },
}

export default authResolvers
