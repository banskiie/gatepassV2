import gql from "graphql-tag"

const branchTypeDefs = gql`
  type Branch {
    _id: ID!
    name: String
    address: String
    status: Boolean
    createdAt: DateTime
    updatedAt: DateTime
  }

  type BranchEdge {
    node: Branch!
    cursor: String!
  }

  type BranchConnection {
    edges: [BranchEdge]
    pageInfo: PageInfo
  }

  input CreateBranchInput {
    name: String!
    address: String!
  }

  input UpdateBranchInput {
    _id: ID!
    name: String
    address: String
    status: Boolean
  }

  type Query {
    fetchBranch(_id: ID!): Branch
    fetchBranches: [Branch]
    fetchBranchOptions: [Option]
    fetchBranchTable(
      first: Int = 10
      after: ID
      search: String
      filter: [Filter]
      sort: Sort
    ): BranchConnection
  }

  type Mutation {
    createBranch(input: CreateBranchInput!): Response
    updateBranch(input: UpdateBranchInput!): Response
    changeBranchStatus(_id: ID!, status: Boolean!): Response
  }

  type Subscription {
    branchCreated: String!
  }
`

export default branchTypeDefs
