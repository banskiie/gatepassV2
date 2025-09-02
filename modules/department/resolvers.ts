import { ObjectId } from "mongoose"
import departmentService from "./services"
import { IContext } from "../shared/interfaces"
import { events } from "@/lib/events"

const departmentResolvers = {
  Query: {
    fetchDepartment: async (
      _: any,
      { _id }: { _id: ObjectId },
      ctx: IContext
    ) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      try {
        const department = await departmentService.fetchDepartmentById(_id)
        if (!department) throw new Error("Department not found")
        return department
      } catch (error) {
        console.error(error)
        throw new Error("Failed to fetch department")
      }
    },
    fetchDepartments: async (_: any, __: any, ctx: IContext) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      try {
        const departments = await departmentService.fetchAllDepartments()
        if (!departments) throw new Error("No departments found")
        return departments
      } catch (error) {
        console.error(error)
        throw new Error("Failed to fetch departments")
      }
    },
    fetchDepartmentOptions: async (_: any, __: any, ctx: IContext) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      try {
        const options = await departmentService.fetchDepartmentOptions()
        if (!options) throw new Error("No department options found")
        return options
      } catch (error) {
        console.error(error)
        throw new Error("Failed to fetch department options")
      }
    },
    fetchDepartmentTable: async (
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
        const departmentTable = await departmentService.fetchDepartmentTable(
          params
        )
        if (!departmentTable) throw new Error("No department table data found")
        return departmentTable
      } catch (error) {
        console.error(error)
        throw new Error("Failed to fetch department table")
      }
    },
  },
  Mutation: {
    createDepartment: async (
      _: any,
      { input }: { input: any },
      ctx: IContext
    ) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      try {
        const department = await departmentService.createDepartment(input)
        if (!department) throw new Error("Failed to create department")

        // Push event
        events.emit("update", {
          type: "DEPARTMENT_UPDATE",
          payload: {
            refetch: true,
            message: `${ctx.session.user.firstName} ${ctx.session.user.lastName} created a department: ${department.name}.`,
            roles: ["admin", "hr"],
            receivers: [],
          },
        })

        return {
          ok: true,
          message: "Department created successfully",
        }
      } catch (error) {
        console.error(error)
        throw new Error("Failed to create department")
      }
    },
    updateDepartment: async (
      _: any,
      { input }: { input: any },
      ctx: IContext
    ) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      try {
        const department = await departmentService.updateDepartment(
          input._id,
          input
        )
        if (!department) throw new Error("Failed to update department")

        events.emit("update", {
          type: "DEPARTMENT_UPDATE",
          payload: {
            refetch: true,
            message: `${ctx.session.user.firstName} ${ctx.session.user.lastName} updated a department: ${department.name}.`,
            roles: ["admin", "hr"],
            receivers: [],
          },
        })

        return {
          ok: true,
          message: "Department updated successfully",
        }
      } catch (error) {
        console.error(error)
        throw new Error("Failed to update department")
      }
    },
    changeDepartmentStatus: async (
      _: any,
      { _id, status }: { _id: ObjectId; status: boolean },
      ctx: IContext
    ) => {
      if (!ctx?.session) throw new Error("Unauthenticated")
      try {
        const department = await departmentService.changeDepartmentStatus(
          _id,
          status
        )
        if (!department) throw new Error("Failed to change department status")

        events.emit("update", {
          type: "DEPARTMENT_UPDATE",
          payload: {
            refetch: true,
            message: `${ctx.session.user.firstName} ${ctx.session.user.lastName} updated a department: ${department.name}.`,
            roles: ["admin", "hr"],
            receivers: [],
          },
        })

        return {
          ok: true,
          message: `Department status changed to ${status} successfully`,
        }
      } catch (error) {
        console.error(error)
        throw new Error("Failed to change department status")
      }
    },
  },
}

export default departmentResolvers
