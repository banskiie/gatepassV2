import gql from "graphql-tag"

const departmentTypeDefs = gql`
  type Department {
    _id: ID!
    name: String
    address: String
    status: Boolean
    createdAt: DateTime
    updatedAt: DateTime
  }

  type DepartmentEdge {
    node: Department!
    cursor: String!
  }

  type DepartmentConnection {
    edges: [DepartmentEdge]
    pageInfo: PageInfo
  }

  input CreateDepartmentInput {
    name: String!
  }

  input UpdateDepartmentInput {
    _id: ID!
    name: String
    status: Boolean
  }

  type Query {
    fetchDepartment(_id: ID!): Department
    fetchDepartments: [Department]
    fetchDepartmentOptions: [Option]
    fetchDepartmentTable(
      first: Int = 10
      after: ID
      search: String
      filter: [Filter]
      sort: Sort
    ): DepartmentConnection
  }

  type Mutation {
    createDepartment(input: CreateDepartmentInput!): Response
    updateDepartment(input: UpdateDepartmentInput!): Response
    changeDepartmentStatus(_id: ID!, status: Boolean!): Response
  }
`

export default departmentTypeDefs
