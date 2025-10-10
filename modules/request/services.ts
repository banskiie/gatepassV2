import Request from "@/models/Request"
import { ObjectId, Types } from "mongoose"
import { IRequestInput } from "./interfaces"
import { endOfDay, parseISO, startOfDay } from "date-fns"
import User from "@/models/User"
import { IUser } from "../user/interfaces"
import { TPass } from "../shared/interfaces"
import userService from "../user/services"
import { IVehicle } from "../vehicle/interfaces"
import Vehicle from "@/models/Vehicle"

// Fetch Request By ID
const fetchRequestById = async (id: ObjectId) => {
  try {
    const request = await Request.findById(id).populate(
      "createdBy createdFor vehicle startingBranch approvedBy.user endorsedBy.user rejectedBy"
    )
    const pendingPassTypes = request?.gatepassType.filter((t: TPass) =>
      request?.approvedBy.every(
        (a: { user: IUser; pass: TPass }) => a.pass !== t
      )
    )
    const needsEndorsement =
      (request.createdBy?.endorsers.length ||
        request.createdFor?.endorsers.length) &&
      request?.endorsedBy.length <= 0 &&
      request?.requestStatus === "pending"

    const pendingEndorsers: {
      [key: string]: {
        _id: ObjectId
        firstName: string
        lastName: string
      }[]
    } = {}

    const itineraryEndorsers = await User.find(
      {
        _id: {
          $in: [
            ...request?.createdBy?.endorsers,
            ...(request?.createdFor ? request?.createdFor?.endorsers : []),
          ],
        },
        status: true,
      },
      { _id: 1, firstName: 1, lastName: 1 }
    )
    if (needsEndorsement) pendingEndorsers.itinerary = itineraryEndorsers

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

    return { ...request?.toObject(), pendingApprovers, pendingEndorsers }
  } catch (error: any) {
    throw new Error(`Resolver failed: ${error.message}`)
  }
}

// Fetch Active Requests with Vehicles for Dashboard
const fetchActiveRequestsWithVehicles = async () => {
  const requests = await Request.find({
    gatepassType: { $in: ["vehicle"] },
    requestStatus: { $in: ["approved", "departed"] },
  }).populate(
    "createdBy createdFor vehicle startingBranch approvedBy.user endorsedBy.user rejectedBy"
  )
  if (!requests) return []
  return requests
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
  sort = { key: "updatedAt", order: "DESC" },
}: {
  userId?: string
  type?:
    | "admin"
    | "hr"
    | "monitoring"
    | "self"
    | "approver"
    | "endorser"
    | "history"
  first?: number
  after?: string
  search?: string
  filter?: [{ key: string; term: string; type: "TEXT" | "SELECT" | "DATE" }]
  sort?: {
    key: string
    order: "ASC" | "DESC"
  }
}) => {
  try {
    const matchStage: Record<string, any> = {}

    // Handle Global Search
    if (search)
      matchStage.$or = [
        { guestName: { $regex: search, $options: "i" } },
        { "createdFor.firstName": { $regex: search, $options: "i" } },
        { "createdFor.lastName": { $regex: search, $options: "i" } },
        {
          $expr: {
            $regexMatch: {
              input: {
                $concat: ["$createdFor.firstName", " ", "$createdFor.lastName"],
              },
              regex: search,
              options: "i",
            },
          },
        },
        { "createdBy.firstName": { $regex: search, $options: "i" } },
        { "createdBy.lastName": { $regex: search, $options: "i" } },
        {
          $expr: {
            $regexMatch: {
              input: {
                $concat: ["$createdBy.firstName", " ", "$createdBy.lastName"],
              },
              regex: search,
              options: "i",
            },
          },
        },
        { "purposes.destination": { $regex: search, $options: "i" } },
        { "purposes.reason": { $regex: search, $options: "i" } },
        { gatepassType: { $regex: search, $options: "i" } },
        { requestStatus: { $regex: search, $options: "i" } },
      ]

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
            // const from = startOfDay(parseISO(dates[0]))
            // const to = endOfDay(parseISO(dates[1]))
            const from = new Date(dates[0])
            const to = new Date(dates[1])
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
      case "approver":
        if (userId === undefined) break
        const approver: IUser = await userService.fetchUserById(userId)
        const approverType = approver.approverType
        const approverSubordinateIds = (
          approver?.approverSubordinates ?? []
        ).map((a: IUser) => a._id)
        const approverVehicles = (approver?.approverVehicles ?? []).map(
          (v: IVehicle) => v._id
        )

        // If createdFor has endorsers, do not show requests that are still pending endorsement
        matchStage.$and = [
          {
            $or: [
              ...(approverType.includes("itinerary")
                ? [
                    {
                      gatepassType: "itinerary",
                      "approvedBy.pass": {
                        $ne: "itinerary",
                      },
                      $or: [
                        // Requests that do not need endorsement and has created for
                        {
                          $and: [
                            { requestStatus: { $in: ["pending"] } },
                            { createdFor: { $exists: true, $ne: null } },
                            {
                              "createdFor._id": {
                                $in: approverSubordinateIds,
                              },
                            },
                            {
                              $or: [
                                { "createdFor.endorsers": { $size: 0 } },
                                {
                                  $and: [
                                    {
                                      "createdFor.endorsers": {
                                        $ne: [],
                                      },
                                      endorsedBy: { $exists: true, $ne: [] },
                                    },
                                  ],
                                },
                              ],
                            },
                          ],
                        },
                        // Requests that do not need endorsement and has no created for
                        {
                          $and: [
                            { requestStatus: { $in: ["pending"] } },
                            { createdFor: { $exists: false, $ne: null } },
                            {
                              "createdBy._id": {
                                $in: approverSubordinateIds,
                              },
                            },
                            {
                              $or: [
                                { "createdBy.endorsers": { $size: 0 } },
                                {
                                  $and: [
                                    {
                                      "createdBy.endorsers": {
                                        $ne: [],
                                      },
                                      endorsedBy: { $exists: true, $ne: [] },
                                    },
                                  ],
                                },
                              ],
                            },
                          ],
                        },
                        // Requests that needed endorsement and has created for
                        {
                          $and: [
                            { requestStatus: { $in: ["endorsed"] } },
                            { createdFor: { $exists: true, $ne: null } },
                            {
                              "createdFor._id": {
                                $in: approverSubordinateIds,
                              },
                            },
                            {
                              endorsedBy: { $exists: true, $ne: [] },
                            },
                          ],
                        },
                        // Requests that needed endorsement and has no created for
                        {
                          $and: [
                            { requestStatus: { $in: ["endorsed"] } },
                            { createdFor: { $exists: false, $ne: null } },
                            {
                              "createdBy._id": {
                                $in: approverSubordinateIds,
                              },
                            },
                            {
                              endorsedBy: { $exists: true, $ne: [] },
                            },
                          ],
                        },
                      ],
                    },
                  ]
                : []),
              ...(approverType?.includes("vehicle")
                ? [
                    {
                      gatepassType: "vehicle",
                      "approvedBy.pass": {
                        $ne: "vehicle",
                      },
                      requestStatus: { $in: ["pending", "endorsed"] },
                      "vehicle._id": {
                        $in: approverVehicles,
                      },
                    },
                  ]
                : []),
              ...(approverType?.includes("emergency")
                ? [
                    {
                      gatepassType: "emergency",
                      requestStatus: { $in: ["pending", "endorsed"] },
                    },
                  ]
                : []),
              ...(approverType?.includes("sick_leave")
                ? [
                    {
                      gatepassType: "sick_leave",
                      requestStatus: { $in: ["pending", "endorsed"] },
                    },
                  ]
                : []),
            ],
          },
        ]
        break
      case "endorser":
        if (userId === undefined) break
        const endorser = await userService.fetchUserById(userId)
        const endorserSubordinateIds = endorser.endorserSubordinates.map(
          (a: IUser) => a._id
        )

        matchStage.$and = [
          {
            $or: [
              { "createdFor._id": { $in: endorserSubordinateIds } },
              { "createdBy._id": { $in: endorserSubordinateIds } },
            ],
          },
          { requestStatus: "pending" },
          {
            gatepassType: { $nin: ["sick_leave", "emergency"] },
          },
        ]
        break
      case "history":
        if (userId === undefined) break
        const user: IUser = await userService.fetchUserById(userId)
        switch (user.role) {
          case "user":
            matchStage.$and = [
              {
                $or: [
                  { "createdBy._id": new Types.ObjectId(userId) },
                  { "createdFor._id": new Types.ObjectId(userId) },
                  { "approvedBy.user._id": new Types.ObjectId(userId) },
                  { "endorsedBy.user._id": new Types.ObjectId(userId) },
                  { rejectedBy: new Types.ObjectId(userId) },
                ],
              },
              {
                requestStatus: { $in: ["completed", "rejected"] },
              },
            ]
            break
          case "monitoring":
            matchStage.$and = [
              { startingBranch: user.branch },
              {
                requestStatus: { $in: ["completed", "rejected"] },
              },
            ]
            break
        }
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
  } catch (error: any) {
    throw new Error(error.message)
  }
}

// Fetch Approver List for Notification
const fetchApproverList = async (args: any) => {
  const { createdBy, createdFor, gatepassType, vehicle } = args
  const requestUser = createdFor
    ? await User.findById(createdFor)
    : createdBy
    ? await User.findById(createdBy)
    : null

  const itineraryApprovers = gatepassType.includes("itinerary")
    ? requestUser?.approvers || []
    : []
  const vehicleApprover = !!(gatepassType.includes("vehicle") && vehicle)
    ? await Vehicle.findById(vehicle)
    : null
  const emergencyApprovers = gatepassType.includes("emergency")
    ? await User.find({ approverType: "emergency", status: true }, { _id: 1 })
    : []
  const sickLeaveApprovers = gatepassType.includes("sick_leave")
    ? await User.find({ approverType: "sick_leave", status: true }, { _id: 1 })
    : []

  return Array.from(
    new Set([
      ...(itineraryApprovers.map((a: IUser) => a._id) || []),
      ...(vehicleApprover?.approvers.map((a: IUser) => a._id) || []),
      ...(emergencyApprovers.map((a: IUser) => a._id) || []),
      ...(sickLeaveApprovers.map((a: IUser) => a._id) || []),
    ])
  )
}

// Fetch Endorser List for Notification
const fetchEndorserList = async (args: any) => {
  const { createdBy, createdFor } = args
  const requestUser = createdFor
    ? await User.findById(createdFor)
    : createdBy
    ? await User.findById(createdBy)
    : null

  return [...(requestUser?.endorsers.map((e: IUser) => e._id) || [])]
}

// Fetch Pending Requests Count By Approver
const fetchPendingCountByUser = async (id: ObjectId) => {
  const user = await userService.fetchUserById(id.toString())
  if (!user) throw new Error("User not found")
  const approverSubordinateIds = user.approverSubordinates.map(
    (a: IUser) => a._id
  )
  const approverType = user.approverType
  const endorserSubordinateIds = user.endorserSubordinates.map(
    (a: IUser) => a._id
  )
  const approverVehicles = user.approverVehicles.map((v: IVehicle) => v._id)

  const approvalsCount = await Request.countDocuments({
    $and: [
      {
        $or: [
          ...(approverType.includes("itinerary")
            ? [
                {
                  gatepassType: "itinerary",
                  "approvedBy.pass": {
                    $ne: "itinerary",
                  },
                  $or: [
                    // Requests that do not need endorsement and has created for
                    {
                      $and: [
                        { requestStatus: { $in: ["pending"] } },
                        { createdFor: { $exists: true, $ne: null } },
                        {
                          "createdFor._id": {
                            $in: approverSubordinateIds,
                          },
                        },
                        {
                          $or: [
                            { "createdFor.endorsers": { $size: 0 } },
                            {
                              $and: [
                                {
                                  "createdFor.endorsers": {
                                    $ne: [],
                                  },
                                  endorsedBy: { $exists: true, $ne: [] },
                                },
                              ],
                            },
                          ],
                        },
                      ],
                    },
                    // Requests that do not need endorsement and has no created for
                    {
                      $and: [
                        { requestStatus: { $in: ["pending"] } },
                        { createdFor: { $exists: false, $ne: null } },
                        {
                          "createdBy._id": {
                            $in: approverSubordinateIds,
                          },
                        },
                        {
                          $or: [
                            { "createdBy.endorsers": { $size: 0 } },
                            {
                              $and: [
                                {
                                  "createdBy.endorsers": {
                                    $ne: [],
                                  },
                                  endorsedBy: { $exists: true, $ne: [] },
                                },
                              ],
                            },
                          ],
                        },
                      ],
                    },
                    // Requests that needed endorsement and has created for
                    {
                      $and: [
                        { requestStatus: { $in: ["endorsed"] } },
                        { createdFor: { $exists: true, $ne: null } },
                        {
                          "createdFor._id": {
                            $in: approverSubordinateIds,
                          },
                        },
                        {
                          endorsedBy: { $exists: true, $ne: [] },
                        },
                      ],
                    },
                    // Requests that needed endorsement and has no created for
                    {
                      $and: [
                        { requestStatus: { $in: ["endorsed"] } },
                        { createdFor: { $exists: false, $ne: null } },
                        {
                          "createdBy._id": {
                            $in: approverSubordinateIds,
                          },
                        },
                        {
                          endorsedBy: { $exists: true, $ne: [] },
                        },
                      ],
                    },
                  ],
                },
              ]
            : []),
          ...(approverType?.includes("vehicle")
            ? [
                {
                  gatepassType: "vehicle",
                  "approvedBy.pass": {
                    $ne: "vehicle",
                  },
                  requestStatus: { $in: ["pending", "endorsed"] },
                  "vehicle._id": {
                    $in: approverVehicles,
                  },
                },
              ]
            : []),
          ...(approverType?.includes("emergency")
            ? [
                {
                  gatepassType: "emergency",
                  requestStatus: { $in: ["pending", "endorsed"] },
                },
              ]
            : []),
          ...(approverType?.includes("sick_leave")
            ? [
                {
                  gatepassType: "sick_leave",
                  requestStatus: { $in: ["pending", "endorsed"] },
                },
              ]
            : []),
        ],
      },
    ],
  })
  const endorsementsCount = await Request.countDocuments({
    $and: [
      {
        $or: [
          { "createdFor._id": { $in: endorserSubordinateIds } },
          { "createdBy._id": { $in: endorserSubordinateIds } },
        ],
      },
      { requestStatus: "pending" },
      {
        gatepassType: { $nin: ["sick_leave", "emergency"] },
      },
    ],
  })
  return {
    approvals: approvalsCount,
    endorsements: endorsementsCount,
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
const updateRequest = async (id: ObjectId, input: any) => {
  return await Request.findByIdAndUpdate(id, input, { new: true }).then((doc) =>
    doc.populate(
      "createdBy createdFor vehicle startingBranch approvedBy.user endorsedBy.user rejectedBy"
    )
  )
}

const requestService = {
  fetchRequestById,
  fetchActiveRequestsWithVehicles,
  fetchAllRequests,
  fetchRequestTable,
  fetchApproverList,
  fetchEndorserList,
  fetchPendingCountByUser,
  createRequest,
  updateRequest,
}

export default requestService
