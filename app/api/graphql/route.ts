import { startServerAndCreateNextHandler } from "@as-integrations/next"
import { ApolloServer } from "@apollo/server"
import { NextRequest } from "next/server"
import { makeExecutableSchema } from "@graphql-tools/schema"
// Cron Jobs
import { getToken } from "next-auth/jwt"
import dotenv from "dotenv"
import { connectDB } from "@/lib/db"
import { resolvers, typeDefs } from "@/modules"

dotenv.config()

export const schema = makeExecutableSchema({ resolvers, typeDefs })
const server = new ApolloServer({
  schema,
})
const handler = startServerAndCreateNextHandler<NextRequest>(server, {
  context: async (req: NextRequest) => {
    await connectDB()

    // if (process.env.NODE_ENV !== "production") {
    //   const authUser = {
    //     _id: "67a1ab2da9e77c663d11e1f9",
    //     username: "nats.team",
    //     firstName: "Nats",
    //     lastName: "Admin",
    //     email: "test@gmail.com",
    //     password:
    //       "$2a$12$v5FSpB7MmBnsWsNRPs.EluIi.nsF031GusXUPsIDkGovFdOIHMKF.",
    //     department: {
    //       $oid: "6747d1dbde8ede2c214fe551",
    //     },
    //     status: true,
    //     approverType: ["itinerary", "emergency", "sick_leave", "vehicle"],
    //     endorserType: ["itinerary"],
    //     createdAt: {
    //       $date: "2017-08-25T01:35:45.000Z",
    //     },
    //     updatedAt: {
    //       $date: "2025-03-18T01:05:24.775Z",
    //     },
    //     sendEmailNotifs: false,
    //     branch: {
    //       $oid: "6747ce8535995e3cbc17b3dc",
    //     },
    //     approvers: [],
    //     endorsers: [],
    //     role: "admin",
    //     __v: 0,
    //   }
    //   return {
    //     req,
    //     session: {
    //       user: authUser,
    //     },
    //   }
    // }

    const session = await getToken({ req, secret: process.env.NEXTAUTH_SECRET })
    return {
      req,
      session,
    }
  },
})

export async function GET(request: NextRequest) {
  return handler(request)
}

export async function POST(request: NextRequest) {
  return handler(request)
}
