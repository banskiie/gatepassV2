import { ObjectId } from "mongoose"
import branchService from "./services"
import { IContext } from "../shared/interfaces"
import { events } from "@/lib/events"

const branchResolvers = {
  Query: {
    fetchBranch: async (_: any, { _id }: { _id: ObjectId }, ctx: IContext) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      try {
        const branch = await branchService.fetchBranchById(_id)
        if (!branch) throw new Error("Branch not found")
        return branch
      } catch (error) {
        console.error(error)
        throw new Error("Failed to fetch branch")
      }
    },
    fetchBranches: async (_: any, __: any, ctx: IContext) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      try {
        const branches = await branchService.fetchAllBranches()
        if (!branches) throw new Error("No branches found")
        return branches
      } catch (error) {
        console.error(error)
        throw new Error("Failed to fetch branches")
      }
    },
    fetchBranchOptions: async (_: any, __: any, ctx: IContext) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      try {
        const options = await branchService.fetchBranchOptions()
        if (!options) throw new Error("No branch options found")
        return options
      } catch (error) {
        console.error(error)
        throw new Error("Failed to fetch branch options")
      }
    },
    fetchBranchTable: async (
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
      }
    ) => {
      try {
        const branchTable = await branchService.fetchBranchTable(params)
        if (!branchTable) throw new Error("No branch table data found")
        return branchTable
      } catch (error) {
        console.error(error)
        throw new Error("Failed to fetch branch table")
      }
    },
  },
  Mutation: {
    createBranch: async (_: any, { input }: { input: any }, ctx: IContext) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      try {
        const branch = await branchService.createBranch(input)
        if (!branch) throw new Error("Failed to create branch")

        // Push event
        events.emit("update", {
          type: "BRANCH_UPDATE",
          payload: {
            refetch: true,
            message: `${ctx.session.user.firstName} ${ctx.session.user.lastName} created a branch: ${branch.name}.`,
            roles: ["admin", "hr"],
            receivers: [],
          },
        })

        return {
          ok: true,
          message: "Branch created successfully",
        }
      } catch (error) {
        console.error(error)
        throw new Error("Failed to create branch")
      }
    },
    updateBranch: async (_: any, { input }: { input: any }, ctx: IContext) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      try {
        const branch = await branchService.updateBranch(input._id, input)
        if (!branch) throw new Error("Failed to update branch")

        // Push event
        events.emit("update", {
          type: "BRANCH_UPDATE",
          payload: {
            refetch: true,
            message: `${ctx.session.user.firstName} ${ctx.session.user.lastName} updated a branch: ${branch.name}.`,
            roles: ["admin", "hr"],
            receivers: [],
          },
        })

        return {
          ok: true,
          message: "Branch updated successfully",
        }
      } catch (error) {
        console.error(error)
        throw new Error("Failed to update branch")
      }
    },
    changeBranchStatus: async (
      _: any,
      { _id, status }: { _id: ObjectId; status: boolean },
      ctx: IContext
    ) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      try {
        const branch = await branchService.changeBranchStatus(_id, status)
        if (!branch) throw new Error("Failed to change branch status")

        events.emit("update", {
          type: "BRANCH_UPDATE",
          payload: {
            refetch: true,
            message: `${ctx.session.user.firstName} ${ctx.session.user.lastName} updated a branch: ${branch.name}.`,
            roles: ["admin", "hr"],
            receivers: [],
          },
        })

        return {
          ok: true,
          message: `Branch status changed to ${status} successfully`,
        }
      } catch (error) {
        console.error(error)
        throw new Error("Failed to change branch status")
      }
    },
  },
}

export default branchResolvers
