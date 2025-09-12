import Branch from "@/models/Branch"
import { ObjectId } from "mongoose"
import { IBranchInput } from "./interfaces"
import { startOfDay, parseISO, endOfDay } from "date-fns"

// Fetch Branch By ID
const fetchBranchById = async (id: ObjectId) => Branch.findById(id)

// Fetch All Branches
const fetchAllBranches = async () => await Branch.find()

// Fetch Branch Options
const fetchBranchOptions = async () => {
  const branches = await Branch.find({ status: true })
  return branches.map((branch) => ({
    label: branch.name,
    value: branch._id,
  }))
}

// Fetch Branch Datatable Data
const fetchBranchTable = async ({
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
  if (search)
    matchStage.$or = [
      { name: { $regex: search, $options: "i" } },
      { address: { $regex: search, $options: "i" } },
    ]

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
    const doc = await Branch.findById(after)
    if (doc && sort.key) {
      // Sort determines the direction of the cursor and the key to use
      matchStage[sort.key] = {
        [sort.order === "ASC" ? "$gt" : "$lt"]:
          doc[sort.key as keyof typeof doc],
      }
    }
  }

  // Execute aggregation
  const branches = await Branch.aggregate([
    { $match: matchStage },
    { $sort: { [sort.key]: sort.order == "ASC" ? 1 : -1 } },
    { $limit: first + 1 },
    {
      $project: {
        _id: 1,
        name: 1,
        address: 1,
        status: 1,
        createdAt: 1,
        updatedAt: 1,
      },
    },
  ])

  // Map the results to edges
  const edges = branches
    .slice(0, first > 0 ? first : branches.length)
    .map((branch) => ({
      node: branch,
      cursor: branch._id.toString(),
    }))

  // Remove the cursor condition from the match stage to get the actual total count
  const totalStage = { ...matchStage }
  if (totalStage[sort.key]) {
    delete totalStage[sort.key]
  }
  const total = await Branch.aggregate([
    { $match: totalStage },
    { $count: "count" },
  ])
  const totalCount = total.length > 0 ? total[0].count : 0

  return {
    edges,
    pageInfo: {
      total: totalCount,
      hasNextPage: branches.length > first,
      endCursor: edges.length
        ? edges[edges.length - 1].node._id.toString()
        : null,
    },
  }
}

// Create Branch
const createBranch = async (input: IBranchInput) => Branch.create(input)

// Update Branch
const updateBranch = async (id: ObjectId, input: IBranchInput) => {
  return await Branch.findByIdAndUpdate(id, input, { new: true })
}

// Change Branch Status
const changeBranchStatus = async (id: ObjectId, status: boolean) => {
  return await Branch.findByIdAndUpdate(id, { status }, { new: true })
}

const branchService = {
  fetchBranchById,
  fetchAllBranches,
  fetchBranchTable,
  fetchBranchOptions,
  createBranch,
  updateBranch,
  changeBranchStatus,
}

export default branchService
