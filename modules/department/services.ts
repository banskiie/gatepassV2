import Department from "@/models/Department"
import { ObjectId } from "mongoose"
import { IDepartmentInput } from "./interfaces"
import { endOfDay, parseISO, startOfDay } from "date-fns"

// Fetch Department By ID
const fetchDepartmentById = async (id: ObjectId) => Department.findById(id)

// Fetch All Departments
const fetchAllDepartments = async () => Department.find()

// Fetch Department Options
const fetchDepartmentOptions = async () => {
  const departments = await Department.find({ status: true })
  return departments.map((department) => ({
    label: department.name,
    value: department._id,
  }))
}

// Fetch Department Datatable Data
const fetchDepartmentTable = async ({
  first = 10,
  after,
  search,
  filter,
  sort = { key: "_id", order: "DESC" },
}: {
  first?: number
  after?: string
  search?: string
  filter?: [{ key: string; term: string; type: "TEXT" | "SELECT" | "DATE" }]
  sort?: {
    key: string
    order: "ASC" | "DESC"
  }
}) => {
  const matchStage: Record<string, any> = {}

  // Handle Global Search
  if (search) matchStage.$or = [{ name: { $regex: search, $options: "i" } }]

  // Handle column filtering
  if (filter && filter.length > 0)
    matchStage.$and = filter.map(({ key, term, type }) => {
      switch (type) {
        case "TEXT":
          return { [key]: { $regex: term, $options: "i" } }
        case "DATE":
          // Date Range Filtering
          const dates = term.split("_")
          if (dates.length !== 2) throw new Error("Invalid date range format")
          const from = startOfDay(parseISO(dates[0]))
          const to = endOfDay(parseISO(dates[1]))
          return { [key]: { $gte: from, $lte: to } }
        case "SELECT":
          // Select Filtering
          return {
            [key]: term === "true" ? true : term === "false" ? false : term,
          }
      }
    })

  // Handle Pagination
  if (after) {
    const doc = await Department.findById(after)
    if (doc && sort.key) {
      // Sort determines the direction of the cursor and the key to use
      matchStage[sort.key] = {
        [sort.order === "ASC" ? "$gt" : "$lt"]:
          doc[sort.key as keyof typeof doc],
      }
    }
  }

  // Execute aggregation
  const departments = await Department.aggregate([
    { $match: matchStage },
    { $sort: { [sort.key]: sort.order == "ASC" ? 1 : -1 } },
    { $limit: first + 1 },
    {
      $project: {
        _id: 1,
        name: 1,
        status: 1,
        createdAt: 1,
        updatedAt: 1,
      },
    },
  ])

  // Map the results to edges
  const edges = departments
    .slice(0, first > 0 ? first : departments.length)
    .map((department) => ({
      node: department,
      cursor: department._id.toString(),
    }))

  // Remove the cursor condition from the match stage to get the actual total count
  const totalStage = { ...matchStage }
  if (totalStage[sort.key]) {
    delete totalStage[sort.key]
  }
  const total = await Department.aggregate([
    { $match: totalStage },
    { $count: "count" },
  ])
  const totalCount = total.length > 0 ? total[0].count : 0

  return {
    edges,
    pageInfo: {
      total: totalCount,
      hasNextPage: departments.length > first,
      endCursor: edges.length
        ? edges[edges.length - 1].node._id.toString()
        : null,
    },
  }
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
  fetchDepartmentOptions,
  fetchDepartmentTable,
  createDepartment,
  updateDepartment,
  changeDepartmentStatus,
}

export default departmentService
