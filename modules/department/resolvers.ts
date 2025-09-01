import { ObjectId } from "mongoose"
import departmentService from "./services"

const departmentResolvers = {
  Query: {
    fetchDepartment: async (_: any, { _id }: { _id: ObjectId }) => {
      try {
        const department = await departmentService.fetchDepartmentById(_id)
        if (!department) throw new Error("Department not found")
        return department
      } catch (error) {
        console.error(error)
        throw new Error("Failed to fetch department")
      }
    },
    fetchDepartments: async (
      _: any,
      { status = true, limit }: { status: boolean; limit: number }
    ) => {
      try {
        const filteredDepartments =
          await departmentService.fetchAllDepartmentsByStatusAndLimit(
            status,
            limit
          )
        if (!filteredDepartments) throw new Error("No departments found")
        return filteredDepartments
      } catch (error) {
        console.error(error)
        throw new Error("Failed to fetch departments")
      }
    },
    fetchDepartmentOptions: async () => {
      try {
        const options = await departmentService.fetchDepartmentOptions()
        if (!options) throw new Error("No department options found")
        return options
      } catch (error) {
        console.error(error)
        throw new Error("Failed to fetch department options")
      }
    },
  },
  Mutation: {
    createDepartment: async (_: any, { input }: { input: any }) => {
      try {
        const department = await departmentService.createDepartment(input)
        if (!department) throw new Error("Failed to create department")
        return {
          ok: true,
          message: "Department created successfully",
        }
      } catch (error) {
        console.error(error)
        throw new Error("Failed to create department")
      }
    },
    updateDepartment: async (_: any, { input }: { input: any }) => {
      try {
        const department = await departmentService.updateDepartment(
          input._id,
          input
        )
        if (!department) throw new Error("Failed to update department")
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
      { _id, status }: { _id: ObjectId; status: boolean }
    ) => {
      try {
        const department = await departmentService.changeDepartmentStatus(
          _id,
          status
        )
        if (!department) throw new Error("Failed to change department status")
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
