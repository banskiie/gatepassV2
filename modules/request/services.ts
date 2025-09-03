import Request from "@/models/Request"
import { ObjectId } from "mongoose"
import { IRequestInput } from "./interfaces"
import { endOfDay, parseISO, startOfDay } from "date-fns"

// Fetch Request By ID
const fetchRequestById = async (id: ObjectId) => Request.findById(id)

// Fetch All Requests
const fetchAllRequests = async () => Request.find()

// Fetch Request Datatable Data
const fetchRequestTable = async ({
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
    const doc = await Request.findById(after)
    if (doc && sort.key) {
      // Sort determines the direction of the cursor and the key to use
      matchStage[sort.key] = {
        [sort.order === "ASC" ? "$gt" : "$lt"]:
          doc[sort.key as keyof typeof doc],
      }
    }
  }

  // Execute aggregation
  const requests = await Request.aggregate([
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
  const edges = requests
    .slice(0, first > 0 ? first : requests.length)
    .map((request) => ({
      node: request,
      cursor: request._id.toString(),
    }))

  // Remove the cursor condition from the match stage to get the actual total count
  const totalStage = { ...matchStage }
  if (totalStage[sort.key]) {
    delete totalStage[sort.key]
  }
  const total = await Request.aggregate([
    { $match: totalStage },
    { $count: "count" },
  ])
  const totalCount = total.length > 0 ? total[0].count : 0

  return {
    edges,
    pageInfo: {
      total: totalCount,
      hasNextPage: requests.length > first,
      endCursor: edges.length
        ? edges[edges.length - 1].node._id.toString()
        : null,
    },
  }
}

// Create Request
const createRequest = async (input: IRequestInput) => Request.create(input)

// Update Request
const updateRequest = async (id: ObjectId, input: IRequestInput) => {
  return await Request.findByIdAndUpdate(id, input, { new: true })
}

const requestService = {
  fetchRequestById,
  fetchAllRequests,
  fetchRequestTable,
  createRequest,
  updateRequest,
}

export default requestService
