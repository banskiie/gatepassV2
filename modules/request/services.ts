import Request from "@/models/Request"
import { ObjectId, Types } from "mongoose"
import { IRequestInput } from "./interfaces"
import { endOfDay, parseISO, startOfDay } from "date-fns"
import User from "@/models/User"
import { IUser } from "../user/interfaces"
import { TPass } from "../shared/interfaces"

// Fetch Request By ID
const fetchRequestById = async (id: ObjectId) => {
  const request = await Request.findById(id).populate(
    "createdBy createdFor vehicle startingBranch approvedBy.user endorsedBy.user rejectedBy"
  )
  const pendingPassTypes = request?.gatepassType.filter((t: TPass) =>
    request?.approvedBy.every((a: { user: IUser; pass: TPass }) => a.pass !== t)
  )
  const pendingApprovers: {
    [key: string]: {
      _id: ObjectId
      firstName: string
      lastName: string
    }[]
  } = {}

  if (pendingPassTypes.includes("itinerary")) {
    const itineraryApprovers = await User.find(
      {
        _id: {
          $in: [
            ...request?.createdBy?.approvers,
            ...(request?.createdFor ? request?.createdFor?.approvers : []),
          ],
        },
        status: true,
      },
      { _id: 1, firstName: 1, lastName: 1 }
    )
    pendingApprovers.itinerary = itineraryApprovers
  }
  if (pendingPassTypes.includes("vehicle") && request.vehicle) {
    const vehicleApprovers = await User.find(
      {
        _id: {
          $in: request?.vehicle?.approvers,
        },
        status: true,
      },
      { _id: 1, firstName: 1, lastName: 1 }
    )
    pendingApprovers.vehicle = vehicleApprovers
  }
  if (pendingPassTypes.includes("sick_leave")) {
    const sickLeaveApprovers = await User.find(
      { approverType: "sick_leave", status: true },
      { _id: 1, firstName: 1, lastName: 1 }
    )
    pendingApprovers.sick_leave = sickLeaveApprovers
  }
  if (pendingPassTypes.includes("emergency")) {
    const emergencyApprovers = await User.find(
      { approverType: "emergency", status: true },
      { _id: 1, firstName: 1, lastName: 1 }
    )
    pendingApprovers.emergency = emergencyApprovers
  }

  return { ...request?.toObject(), pendingApprovers }
}

// Fetch All Requests
const fetchAllRequests = async () =>
  Request.find().populate(
    "createdBy createdFor vehicle startingBranch approvedBy.user endorsedBy.user rejectedBy"
  )

// Fetch Request Datatable Data
const fetchRequestTable = async ({
  userId,
  type,
  first = 10,
  after,
  search,
  filter,
  sort = { key: "_id", order: "ASC" },
}: {
  userId?: string
  type?: "admin" | "hr" | "monitoring" | "self" | "approver" | "endorser"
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
          if (key === "requestedBy") {
            return {
              $or: [
                { guestName: { $regex: term, $options: "i" } },
                { "createdFor.firstName": { $regex: term, $options: "i" } },
                { "createdFor.lastName": { $regex: term, $options: "i" } },
                {
                  $expr: {
                    $regexMatch: {
                      input: {
                        $concat: [
                          "$createdFor.firstName",
                          " ",
                          "$createdFor.lastName",
                        ],
                      },
                      regex: term,
                      options: "i",
                    },
                  },
                },
                { "createdBy.firstName": { $regex: term, $options: "i" } },
                { "createdBy.lastName": { $regex: term, $options: "i" } },
                {
                  $expr: {
                    $regexMatch: {
                      input: {
                        $concat: [
                          "$createdBy.firstName",
                          " ",
                          "$createdBy.lastName",
                        ],
                      },
                      regex: term,
                      options: "i",
                    },
                  },
                },
              ],
            }
          } else if (key === "destination") {
            return { "purposes.destination": { $regex: term, $options: "i" } }
          }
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

  // Table Type Filtering
  switch (type) {
    case "admin":
      // Admin can see all requests, no additional filtering needed
      break
    case "hr":
      // HR can see all requests, no additional filtering needed
      break
    case "monitoring":
      // Monitoring can see approved requests from their branch and departed requests from all branches
      const monitoringBranch = await User.findById(userId, { branch: 1 })
      matchStage.$or = [
        {
          $and: [
            { "startingBranch._id": monitoringBranch?.branch },
            { requestStatus: "approved" },
          ],
        },
        { requestStatus: "departed" },
      ]
      break
    case "self":
      matchStage.$or = [
        { "createdBy._id": new Types.ObjectId(userId) },
        { "createdFor._id": new Types.ObjectId(userId) },
      ]
      break
  }

  // Execute aggregation
  const requests = await Request.aggregate([
    {
      $lookup: {
        from: "users",
        localField: "createdBy",
        foreignField: "_id",
        as: "createdBy",
      },
    },
    {
      $unwind: {
        path: "$createdBy",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "createdFor",
        foreignField: "_id",
        as: "createdFor",
      },
    },
    {
      $unwind: {
        path: "$createdFor",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: "vehicles",
        localField: "vehicle",
        foreignField: "_id",
        as: "vehicle",
      },
    },
    {
      $unwind: {
        path: "$vehicle",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: "branches",
        localField: "startingBranch",
        foreignField: "_id",
        as: "startingBranch",
      },
    },
    {
      $unwind: {
        path: "$startingBranch",
        preserveNullAndEmptyArrays: true,
      },
    },
    // Lookup for each approvedBy.user in the approvedBy array
    {
      $lookup: {
        from: "users",
        localField: "approvedBy.user",
        foreignField: "_id",
        as: "approvedByUsers",
      },
    },
    // Replace approvedBy.user with the populated users
    {
      $addFields: {
        approvedBy: {
          $map: {
            input: "$approvedBy",
            as: "ab",
            in: {
              $mergeObjects: [
                "$$ab",
                {
                  user: {
                    $arrayElemAt: [
                      {
                        $filter: {
                          input: "$approvedByUsers",
                          as: "u",
                          cond: { $eq: ["$$u._id", "$$ab.user"] },
                        },
                      },
                      0,
                    ],
                  },
                },
              ],
            },
          },
        },
      },
    },
    { $match: matchStage },
    { $sort: { [sort.key]: sort.order == "ASC" ? 1 : -1 } },
    { $limit: first + 1 },
    {
      $project: {
        _id: 1,
        createdBy: 1,
        createdFor: 1,
        gatepassType: 1,
        isGuest: 1,
        guestName: 1,
        purposes: 1,
        isBusinessTrip: 1,
        vehicle: 1,
        expectedDeparture: 1,
        startingBranch: 1,
        approvedBy: 1,
        requestStatus: 1,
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
    {
      $lookup: {
        from: "users",
        localField: "createdBy",
        foreignField: "_id",
        as: "createdBy",
      },
    },
    {
      $unwind: {
        path: "$createdBy",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "createdFor",
        foreignField: "_id",
        as: "createdFor",
      },
    },
    {
      $unwind: {
        path: "$createdFor",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: "vehicles",
        localField: "vehicle",
        foreignField: "_id",
        as: "vehicle",
      },
    },
    {
      $unwind: {
        path: "$vehicle",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: "branches",
        localField: "startingBranch",
        foreignField: "_id",
        as: "startingBranch",
      },
    },
    {
      $unwind: {
        path: "$startingBranch",
        preserveNullAndEmptyArrays: true,
      },
    },
    // Lookup for each approvedBy.user in the approvedBy array
    {
      $lookup: {
        from: "users",
        localField: "approvedBy.user",
        foreignField: "_id",
        as: "approvedByUsers",
      },
    },
    // Replace approvedBy.user with the populated users
    {
      $addFields: {
        approvedBy: {
          $map: {
            input: "$approvedBy",
            as: "ab",
            in: {
              $mergeObjects: [
                "$$ab",
                {
                  user: {
                    $arrayElemAt: [
                      {
                        $filter: {
                          input: "$approvedByUsers",
                          as: "u",
                          cond: { $eq: ["$$u._id", "$$ab.user"] },
                        },
                      },
                      0,
                    ],
                  },
                },
              ],
            },
          },
        },
      },
    },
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
const createRequest = async (input: IRequestInput) =>
  await Request.create(input).then((doc) =>
    doc.populate(
      "createdBy createdFor vehicle startingBranch approvedBy.user endorsedBy.user rejectedBy"
    )
  )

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
