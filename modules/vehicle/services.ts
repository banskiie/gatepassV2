import Vehicle from "@/models/Vehicle"
import { ObjectId } from "mongoose"
import { IVehicleInput } from "./interfaces"
import { endOfDay, parseISO, startOfDay } from "date-fns"

// Fetch Vehicle By ID
const fetchVehicleById = async (id: ObjectId) =>
  Vehicle.findById(id).populate("branch department approvers")

// Fetch All Vehicles
const fetchAllVehicles = async () =>
  Vehicle.find().populate("branch department approvers")

// Fetch Vehicle Options
const fetchVehicleOptions = async () => {
  const vehicles = await Vehicle.find({ status: true })
  return vehicles.map((vehicle) => ({
    label: vehicle.name,
    value: vehicle._id,
  }))
}

// Fetch Vehicle Datatable Data
const fetchVehicleTable = async ({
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
      { plateNumber: { $regex: search, $options: "i" } },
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
    const doc = await Vehicle.findById(after)
    if (doc && sort.key) {
      // Sort determines the direction of the cursor and the key to use
      matchStage[sort.key] = {
        [sort.order === "ASC" ? "$gt" : "$lt"]:
          doc[sort.key as keyof typeof doc],
      }
    }
  }

  // Execute aggregation
  const vehicles = await Vehicle.aggregate([
    { $match: matchStage },
    { $sort: { [sort.key]: sort.order == "ASC" ? 1 : -1 } },
    { $limit: first + 1 },
    {
      $project: {
        _id: 1,
        name: 1,
        description: 1,
        plateNumber: 1,
        status: 1,
        isAvailable: 1,
      },
    },
  ])

  // Map the results to edges
  const edges = vehicles
    .slice(0, first > 0 ? first : vehicles.length)
    .map((vehicle) => ({
      node: vehicle,
      cursor: vehicle._id.toString(),
    }))

  // Remove the cursor condition from the match stage to get the actual total count
  const totalStage = { ...matchStage }
  if (totalStage[sort.key]) {
    delete totalStage[sort.key]
  }
  const total = await Vehicle.aggregate([
    { $match: totalStage },
    { $count: "count" },
  ])
  const totalCount = total.length > 0 ? total[0].count : 0

  return {
    edges,
    pageInfo: {
      total: totalCount,
      hasNextPage: vehicles.length > first,
      endCursor: edges.length
        ? edges[edges.length - 1].node._id.toString()
        : null,
    },
  }
}

// Create Vehicle
const createVehicle = async (input: IVehicleInput) => Vehicle.create(input)

// Update Vehicle
const updateVehicle = async (id: ObjectId, input: IVehicleInput) => {
  return await Vehicle.findByIdAndUpdate(id, input, { new: true })
}

// Change Vehicle Status
const changeVehicleStatus = async (id: ObjectId, status: boolean) => {
  return await Vehicle.findByIdAndUpdate(id, { status }, { new: true })
}

const vehicleService = {
  fetchVehicleById,
  fetchAllVehicles,
  fetchVehicleOptions,
  fetchVehicleTable,
  createVehicle,
  updateVehicle,
  changeVehicleStatus,
}

export default vehicleService
