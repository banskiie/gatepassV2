import gql from "graphql-tag"

const departmentTypeDefs = gql`
  type Department {
    _id: ID!
    name: String
    status: Boolean
    createdAt: DateTime
    updatedAt: DateTime
  }

  input CreateDepartmentInput {
    name: String!
  }

  input UpdateDepartmentInput {
    _id: ID!
    name: String
  }

  type Query {
    fetchDepartment(_id: ID!): Department
    fetchDepartments(status: Boolean = true, limit: Int = 10): [Department]
    fetchDepartmentOptions: [Option]
  }

  type Mutation {
    createDepartment(input: CreateDepartmentInput!): Response
    updateDepartment(input: UpdateDepartmentInput!): Response
    changeDepartmentStatus(_id: ID!, status: Boolean!): Response
  }
`

export default departmentTypeDefs
