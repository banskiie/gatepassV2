import User from "@/models/User"
import { ObjectId } from "mongoose"
import { IUserInput } from "./interfaces"
import bcrypt from "bcryptjs"

// Fetch User By ID
const fetchUserById = async (id: ObjectId) =>
  User.findById(id).populate("branch department approvers endorsers")

// Fetch All Users
const fetchAllUsers = async () =>
  User.find().populate("branch department approvers endorsers")

// Fetch All Users with Limit
const fetchAllUsersByStatusAndLimit = async (status: boolean, limit: number) =>
  User.find({ status })
    .limit(limit)
    .populate("branch department approvers endorsers")

// Fetch User Options
const fetchUserOptions = async () => {
  const users = await fetchAllUsers()
  return users.map((user) => ({
    label: `${user.lastName}, ${user.firstName}`,
    value: user._id,
  }))
}

// Create User
const createUser = async (input: IUserInput) =>
  await User.create({
    ...input,
    password: await bcrypt.hash(input.password, 10),
  })

// Update User
const updateUser = async (id: ObjectId, input: IUserInput) =>
  await User.findByIdAndUpdate(id, input, { new: true })

// Change User Status
const changeUserStatus = async (id: ObjectId, status: boolean) =>
  await User.findByIdAndUpdate(id, { status }, { new: true })

const userService = {
  fetchUserById,
  fetchAllUsers,
  fetchAllUsersByStatusAndLimit,
  fetchUserOptions,
  createUser,
  updateUser,
  changeUserStatus,
}

export default userService
