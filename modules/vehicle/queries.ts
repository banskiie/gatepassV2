import { gql } from "@apollo/client"

export const FETCH_VEHICLE = gql`
  query FetchVehicle($_id: ID!) {
    fetchVehicle(_id: $_id) {
      _id
      name
      plateNumber
      description
      department {
        _id
        name
      }
      branch {
        _id
        name
      }
      approvers {
        _id
        firstName
        lastName
      }
      isAvailable
      status
      createdAt
      updatedAt
    }
  }
`

export const FETCH_ALL_VEHICLES = gql`
  query FetchAllVehicles($status: Boolean, $limit: Int) {
    fetchVehicles(status: $status, limit: $limit) {
      _id
      name
      plateNumber
      description
      department {
        _id
        name
      }
      branch {
        _id
        name
      }
      approvers {
        _id
        firstName
        lastName
      }
      isAvailable
      status
      createdAt
      updatedAt
    }
  }
`

export const FETCH_VEHICLE_OPTIONS = gql`
  query FetchVehicleOptions {
    fetchVehicleOptions {
      label
      value
    }
  }
`

export const FETCH_VEHICLE_TABLE = gql`
  query FetchVehicleTable(
    $first: Int
    $after: ID
    $search: String
    $filter: [Filter]
    $sort: Sort
  ) {
    fetchVehicleTable(
      first: $first
      after: $after
      search: $search
      filter: $filter
      sort: $sort
    ) {
      edges {
        cursor
        node {
          _id
          name
          plateNumber
          status
          isAvailable
        }
      }
      pageInfo {
        total
        hasNextPage
        endCursor
      }
    }
  }
`
