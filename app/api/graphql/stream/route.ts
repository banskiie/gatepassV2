import { NextRequest } from "next/server"
import { makeExecutableSchema } from "@graphql-tools/schema"
import { createHandler } from "graphql-sse"
import { execute, subscribe } from "graphql"
import { resolvers, typeDefs } from "@/modules"

const schema = makeExecutableSchema({ resolvers, typeDefs })

const handler = createHandler({
  schema,
  execute,
  subscribe,
})

// SSE handler
export async function GET(req: NextRequest) {
  return handler(req as any)
}

export async function POST(req: NextRequest) {
  return handler(req as any)
}
