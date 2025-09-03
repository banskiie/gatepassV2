import gql from "graphql-tag"

const vehicleTypeDefs = gql`
  type Vehicle {
    _id: ID!
    name: String!
    plateNumber: String!
    description: String
    department: Department
    branch: Branch
    approvers: [User]
    isAvailable: Boolean!
    status: Boolean!
    createdAt: DateTime
    updatedAt: DateTime
  }

  type VehicleNode {
    _id: ID!
    name: String!
    plateNumber: String!
    description: String
    department: Department
    branch: Branch
    approvers: [User]
    isAvailable: Boolean!
    status: Boolean!
  }

  type VehicleEdge {
    node: VehicleNode!
    cursor: String!
  }

  type VehicleConnection {
    edges: [VehicleEdge]
    pageInfo: PageInfo
  }

  input CreateVehicleInput {
    name: String!
    plateNumber: String!
    description: String
    department: ID!
    branch: ID!
    approvers: [ID]
    isAvailable: Boolean!
  }

  input UpdateVehicleInput {
    _id: ID!
    name: String!
    plateNumber: String
    description: String
    department: ID
    branch: ID
    approvers: [ID]
    isAvailable: Boolean
  }

  type Query {
    fetchVehicle(_id: ID!): Vehicle
    fetchVehicles: [Vehicle]
    fetchVehicleOptions: [Option]
    fetchVehicleTable(
      first: Int = 10
      after: ID
      search: String
      filter: [Filter]
      sort: Sort
    ): VehicleConnection
  }

  type Mutation {
    createVehicle(input: CreateVehicleInput!): Response
    updateVehicle(input: UpdateVehicleInput!): Response
    changeVehicleStatus(_id: ID!, status: Boolean!): Response
  }
`

export default vehicleTypeDefs
