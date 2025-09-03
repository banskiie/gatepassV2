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
