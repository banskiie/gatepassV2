import { gql } from "@apollo/client"

export const FETCH_BRANCH = gql`
  query FetchBranch($_id: ID!) {
    fetchBranch(_id: $_id) {
      _id
      name
      address
      status
      createdAt
      updatedAt
    }
  }
`

export const FETCH_ALL_BRANCHES = gql`
  query FetchAllBranches {
    fetchBranches {
      _id
      name
      address
      status
      createdAt
      updatedAt
    }
  }
`

export const FETCH_BRANCH_OPTIONS = gql`
  query FetchBranchOptions {
    fetchBranchOptions {
      label
      value
    }
  }
`

export const FETCH_BRANCH_TABLE = gql`
  query FetchBranchTable(
    $first: Int
    $after: ID
    $search: String
    $filter: [Filter]
    $sort: Sort
  ) {
    fetchBranchTable(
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
          address
          status
          createdAt
          updatedAt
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
