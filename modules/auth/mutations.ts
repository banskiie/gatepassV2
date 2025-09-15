import { gql } from "@apollo/client"

export const LOGIN = gql`
  mutation LoginUser($username: String!, $password: String!) {
    loginUser(username: $username, password: $password) {
      ok
      message
      user {
        _id
        firstName
        lastName
        username
        contactNumber
        role
        canCreateForGuest
        email
        sendEmailNotifs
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
        status
      }
    }
  }
`
export const CHANGE_PASSWORD = gql`
  mutation ChangePassword($_id: ID!, $newPassword: String!) {
    changePassword(_id: $_id, newPassword: $newPassword) {
      ok
      message
    }
  }
`
