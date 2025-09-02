import gql from "graphql-tag"

const userTypeDefs = gql`
  type User {
    _id: ID!
    firstName: String!
    lastName: String!
    username: String!
    password: String!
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
    approverSubordinates: [User]
    endorserSubordinates: [User]
    status: Boolean
    createdAt: DateTime
    updatedAt: DateTime
  }

  input CreateUserInput {
    firstName: String!
    lastName: String!
    username: String!
    password: String!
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
    password: String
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
    address: String
  }

  type Query {
    fetchUser(_id: ID!): User
    fetchUsers(status: Boolean = true, limit: Int = 10): [User]
    fetchUserOptions: [Option]
  }

  type Mutation {
    createUser(input: CreateUserInput!): Response
    updateUser(input: UpdateUserInput!): Response
    changeUserStatus(_id: ID!, status: Boolean!): Response
  }
`

export default userTypeDefs
