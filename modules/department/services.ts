import Department from "@/models/Department"
import { ObjectId } from "mongoose"
import { IDepartmentInput } from "./interfaces"

// Fetch Department By ID
const fetchDepartmentById = async (id: ObjectId) => Department.findById(id)

// Fetch All Departments
const fetchAllDepartments = async () => Department.find()

// Fetch All Departments with Limit
const fetchAllDepartmentsByStatusAndLimit = async (
  status: boolean,
  limit: number
) => Department.find({ status }).limit(limit)

// Fetch Department Options
const fetchDepartmentOptions = async () => {
  const departments = await fetchAllDepartments()
  return departments.map((department) => ({
    label: department.name,
    value: department._id,
  }))
}

// Create Department
const createDepartment = async (input: IDepartmentInput) =>
  Department.create(input)

// Update Department
const updateDepartment = async (id: ObjectId, input: IDepartmentInput) => {
  return await Department.findByIdAndUpdate(id, input, { new: true })
}

// Change Department Status
const changeDepartmentStatus = async (id: ObjectId, status: boolean) => {
  return await Department.findByIdAndUpdate(id, { status }, { new: true })
}

const departmentService = {
  fetchDepartmentById,
  fetchAllDepartments,
  fetchAllDepartmentsByStatusAndLimit,
  fetchDepartmentOptions,
  createDepartment,
  updateDepartment,
  changeDepartmentStatus,
}

export default departmentService
