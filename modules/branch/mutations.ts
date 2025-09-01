import { gql } from "@apollo/client"

export const CREATE_BRANCH = gql`
  mutation CreateBranch($input: CreateBranchInput!) {
    createBranch(input: $input) {
      ok
      message
    }
  }
`
export const UPDATE_BRANCH = gql`
  mutation UpdateBranch($input: UpdateBranchInput!) {
    updateBranch(input: $input) {
      ok
      message
    }
  }
`

export const CHANGE_BRANCH_STATUS = gql`
  mutation ChangeBranchStatus($_id: ID!, $status: Boolean!) {
    changeBranchStatus(_id: $_id, status: $status) {
      ok
      message
    }
  }
`
