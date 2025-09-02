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
