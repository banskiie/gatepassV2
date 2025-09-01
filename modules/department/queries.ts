import { gql } from "@apollo/client"

export const FETCH_DEPARTMENT = gql`
  query FetchDepartment($_id: ID!) {
    fetchDepartment(_id: $_id) {
      _id
      name
      status
      createdAt
      updatedAt
    }
  }
`

export const FETCH_ALL_DEPARTMENTS = gql`
  query FetchAllDepartments($status: Boolean, $limit: Int) {
    fetchDepartments(status: $status, limit: $limit) {
      _id
      name
      status
    }
  }
`

export const FETCH_DEPARTMENT_OPTIONS = gql`
  query FetchDepartmentOptions {
    fetchDepartmentOptions {
      label
      value
    }
  }
`

export const FETCH_DEPARTMENT_TABLE = gql`
  query FetchDepartmentTable(
    $first: Int
    $after: ID
    $search: String
    $filter: [Filter]
    $sort: Sort
  ) {
    fetchDepartmentTable(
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
