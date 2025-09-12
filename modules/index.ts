import { mergeTypeDefs } from "@graphql-tools/merge"
import { mergeResolvers } from "@graphql-tools/merge"

// Type Defs
import branchTypeDefs from "./branch/typeDefs"
import sharedTypeDefs from "./shared/typeDefs"
import departmentTypeDefs from "./department/typeDefs"

// Resolvers
import branchResolvers from "./branch/resolvers"
import departmentResolvers from "./department/resolvers"
import authTypeDefs from "./auth/typeDefs"
import authResolvers from "./auth/resolvers"
import userResolvers from "./user/resolvers"
import userTypeDefs from "./user/typeDefs"
import vehicleTypeDefs from "./vehicle/typeDefs"
import vehicleResolvers from "./vehicle/resolvers"
import requestTypeDefs from "./request/typeDefs"
import requestResolvers from "./request/resolvers"
import logResolvers from "./log/resolvers"
import logTypeDefs from "./log/typeDefs"

export const typeDefs = mergeTypeDefs([
  authTypeDefs,
  sharedTypeDefs,
  userTypeDefs,
  branchTypeDefs,
  departmentTypeDefs,
  vehicleTypeDefs,
  requestTypeDefs,
  logTypeDefs,
])

export const resolvers = mergeResolvers([
  authResolvers,
  userResolvers,
  branchResolvers,
  departmentResolvers,
  vehicleResolvers,
  requestResolvers,
  logResolvers,
])
