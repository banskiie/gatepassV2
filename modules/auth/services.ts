import bcrypt from "bcryptjs"
import User from "@/models/User"
import { ObjectId } from "mongoose"
import userService from "../user/services"
import Vehicle from "@/models/Vehicle"

// Login
const loginUser = async (username: string, password: string) => {
  const user = await User.findOne({ username, status: true }).populate(
    "branch department approvers endorsers"
  )
  if (!user) throw new Error("User not found")
  const doesPasswordMatch = await bcrypt.compare(password, user.password)
  if (!doesPasswordMatch) throw new Error("Invalid password")
  const { password: removedPassword, ...authUser } = user.toObject()
  const approverSubordinates = await User.find({ approvers: user._id })
  const endorserSubordinates = await User.find({ endorsers: user._id })
  const approverVehicles = await Vehicle.find({ approvers: user._id })
  return {
    ...authUser,
    approverSubordinates,
    endorserSubordinates,
    approverVehicles,
  }
}

// Change Password
const changePassword = async (id: ObjectId, newPassword: string) => {
  const user = await userService.fetchUserById(id)
  if (!user) throw new Error("User not found")
  return User.findByIdAndUpdate(
    id,
    { password: await bcrypt.hash(newPassword, 10) },
    { new: true }
  )
}

const authService = {
  loginUser,
  changePassword,
}

export default authService
