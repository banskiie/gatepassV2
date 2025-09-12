import { gql } from "@apollo/client"

export const CREATE_REQUEST = gql`
  mutation CreateRequest($input: CreateRequestInput!) {
    createRequest(input: $input) {
      ok
      message
    }
  }
`

export const UPDATE_REQUEST = gql`
  mutation UpdateRequest($input: UpdateRequestInput!) {
    updateRequest(input: $input) {
      ok
      message
    }
  }
`

export const APPROVE_REQUEST = gql`
  mutation ApproveRequest($_id: ID!) {
    approveRequest(_id: $_id) {
      ok
      message
    }
  }
`

export const ENDORSE_REQUEST = gql`
  mutation EndorseRequest($_id: ID!) {
    endorseRequest(_id: $_id) {
      ok
      message
    }
  }
`

export const REJECT_REQUEST = gql`
  mutation RejectRequest($_id: ID!) {
    rejectRequest(_id: $_id) {
      ok
      message
    }
  }
`

export const DEPART_REQUEST = gql`
  mutation DepartRequest($_id: ID!) {
    departRequest(_id: $_id) {
      ok
      message
    }
  }
`

export const RETURN_REQUEST = gql`
  mutation ReturnRequest($_id: ID!) {
    returnRequest(_id: $_id) {
      ok
      message
    }
  }
`
