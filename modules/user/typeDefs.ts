import gql from "graphql-tag"

const userTypeDefs = gql`
  type User {
    _id: ID!
    firstName: String!
    lastName: String!
    username: String!
    password: String!
    contactNumber: String
    branch: Branch
    role: Role!
    canCreateForGuest: Boolean
    email: String
    sendEmailNotifs: Boolean
    department: Department
    approverType: [PassType]
    endorserType: [PassType]
    approvers: [User]
    endorsers: [User]
    approverVehicles: [Vehicle]
    approverSubordinates: [User]
    endorserSubordinates: [User]
    status: Boolean
    createdAt: DateTime
    updatedAt: DateTime
  }

  type UserNode {
    _id: ID!
    firstName: String!
    lastName: String!
    username: String!
    role: Role!
    status: Boolean
    approverType: [PassType]
    endorserType: [PassType]
  }

  type UserEdge {
    node: UserNode!
    cursor: String!
  }

  type UserConnection {
    edges: [UserEdge]
    pageInfo: PageInfo
  }

  input CreateUserInput {
    firstName: String!
    lastName: String!
    username: String!
    contactNumber: String
    branch: ID!
    role: Role!
    canCreateForGuest: Boolean
    email: String
    sendEmailNotifs: Boolean
    department: ID
    approverType: [PassType]
    endorserType: [PassType]
    approvers: [ID]
    endorsers: [ID]
  }

  input UpdateUserInput {
    _id: ID!
    firstName: String
    lastName: String
    username: String
    contactNumber: String
    branch: ID
    role: Role
    canCreateForGuest: Boolean
    email: String
    sendEmailNotifs: Boolean
    department: ID
    approverType: [PassType]
    endorserType: [PassType]
    approvers: [ID]
    endorsers: [ID]
  }

  type Query {
    fetchUser(_id: ID!): User
    fetchUsers: [User]
    fetchUserOptions: [Option]
    fetchApproverOptions: [Option]
    fetchEndorserOptions: [Option]
    fetchVehicleApproverOptions: [Option]
    fetchUserTable(
      first: Int = 10
      after: ID
      search: String
      filter: [Filter]
      sort: Sort
    ): UserConnection
  }

  type Mutation {
    createUser(input: CreateUserInput!): Response
    updateUser(input: UpdateUserInput!): Response
    changeUserStatus(_id: ID!, status: Boolean!): Response
  }
`

export default userTypeDefs
