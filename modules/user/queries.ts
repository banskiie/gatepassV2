import { gql } from "@apollo/client"

export const FETCH_USER = gql`
  query FetchUser($_id: ID!) {
    fetchUser(_id: $_id) {
      _id
      username
      firstName
      lastName
      email
      role
      approvers {
        _id
        firstName
        lastName
      }
      endorsers {
        _id
        firstName
        lastName
      }
      approverType
      endorserType
      branch {
        _id
        name
      }
      department {
        _id
        name
      }
      approverSubordinates {
        _id
        firstName
        lastName
      }
      endorserSubordinates {
        _id
        firstName
        lastName
      }
      approverVehicles {
        _id
        name
        plateNumber
      }
      canCreateForGuest
      sendEmailNotifs
      status
      createdAt
      updatedAt
    }
  }
`

export const FETCH_ALL_USERS = gql`
  query FetchAllUsers($status: Boolean, $limit: Int) {
    fetchUsers(status: $status, limit: $limit) {
      _id
      firstName
    }
  }
`

export const FETCH_USER_OPTIONS = gql`
  query FetchUserOptions {
    fetchUserOptions {
      label
      value
    }
  }
`

export const FETCH_APPROVER_OPTIONS = gql`
  query FetchApproverOptions {
    fetchApproverOptions {
      label
      value
    }
  }
`

export const FETCH_ENDORSER_OPTIONS = gql`
  query FetchEndorserOptions {
    fetchEndorserOptions {
      label
      value
    }
  }
`

export const FETCH_VEHICLE_APPROVER_OPTIONS = gql`
  query FetchVehicleApproverOptions {
    fetchVehicleApproverOptions {
      label
      value
    }
  }
`

export const FETCH_USER_TABLE = gql`
  query FetchUserTable(
    $first: Int
    $after: ID
    $search: String
    $filter: [Filter]
    $sort: Sort
  ) {
    fetchUserTable(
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
          firstName
          lastName
          username
          role
          status
          approverType
          endorserType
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
