import gql from "graphql-tag"

const requestTypeDefs = gql`
  enum TableType {
    admin
    hr
    monitoring
    self
    approver
    endorser
    history
  }

  type Purpose {
    destination: String
    reason: String
  }

  type Item {
    name: String
    quantity: Int
    uom: String
    return: Boolean
  }

  type Checker {
    user: User!
    pass: String
  }

  type PendingApprovers {
    itinerary: [User]
    vehicle: [User]
    sick_leave: [User]
    emergency: [User]
  }

  type PendingEndorsers {
    itinerary: [User]
    vehicle: [User]
    sick_leave: [User]
    emergency: [User]
  }

  type Request {
    _id: ID!
    createdBy: User!
    createdFor: User
    isGuest: Boolean!
    guestName: String
    gatepassType: [PassType]
    isBusinessTrip: Boolean!
    startingBranch: Branch!
    purposes: [Purpose]
    items: [Item]
    vehicle: Vehicle
    expectedDeparture: DateTime!
    expectedReturn: DateTime
    actualDeparture: DateTime
    actualReturn: DateTime
    approvedBy: [Checker]
    endorsedBy: [Checker]
    rejectedBy: User
    pendingApprovers: PendingApprovers
    pendingEndorsers: PendingEndorsers
    requestStatus: RequestStatus!
    createdAt: DateTime
    updatedAt: DateTime
  }

  type RequestEdge {
    node: Request!
    cursor: String!
  }

  type RequestConnection {
    edges: [RequestEdge]
    pageInfo: PageInfo
  }

  input PurposeInput {
    destination: String
    reason: String
  }

  input ItemInput {
    name: String
    quantity: Int
    uom: String
    return: Boolean
  }

  input CheckerInput {
    user: ID
    pass: String
  }

  input CreateRequestInput {
    createdFor: ID!
    isGuest: Boolean!
    guestName: String
    gatepassType: [PassType]
    isBusinessTrip: Boolean!
    startingBranch: ID!
    purposes: [PurposeInput]
    items: [ItemInput]
    vehicle: ID
    expectedDeparture: DateTime!
    expectedReturn: DateTime!
  }

  input UpdateRequestInput {
    _id: ID!
    createdBy: ID
    createdFor: ID
    isGuest: Boolean
    guestName: String
    gatepassType: [PassType]
    isBusinessTrip: Boolean!
    startingBranch: ID
    purposes: [PurposeInput]
    items: [ItemInput]
    vehicle: ID
    expectedDeparture: DateTime
    expectedReturn: DateTime
    actualDeparture: DateTime
    actualReturn: DateTime
    approvedBy: [CheckerInput]
    endorsedBy: [CheckerInput]
    rejectedBy: ID
    requestStatus: RequestStatus
    createdAt: DateTime
    updatedAt: DateTime
  }

  type PendingCount {
    approvals: Int
    endorsements: Int
  }

  type Query {
    fetchRequest(_id: ID!): Request
    fetchActiveRequestsWithVehicles: [Request]
    fetchRequests: [Request]
    fetchRequestTable(
      first: Int = 10
      userId: ID
      type: TableType
      after: ID
      search: String
      filter: [Filter]
      sort: Sort
    ): RequestConnection
    fetchPendingCountByUser(_id: ID!): PendingCount
  }

  type Mutation {
    createRequest(input: CreateRequestInput!): Response
    updateRequest(input: UpdateRequestInput!): Response
    approveRequest(_id: ID!): Response
    endorseRequest(_id: ID!): Response
    rejectRequest(_id: ID!): Response
    departRequest(_id: ID!): Response
    returnRequest(_id: ID!): Response
  }
`

export default requestTypeDefs
