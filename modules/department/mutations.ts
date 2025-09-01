import { gql } from "@apollo/client"

export const CREATE_DEPARTMENT = gql`
  mutation CreateDepartment($input: CreateDepartmentInput!) {
    createDepartment(input: $input) {
      ok
      message
    }
  }
`
export const UPDATE_DEPARTMENT = gql`
  mutation UpdateDepartment($input: UpdateDepartmentInput!) {
    updateDepartment(input: $input) {
      ok
      message
    }
  }
`

export const CHANGE_DEPARTMENT_STATUS = gql`
  mutation ChangeDepartmentStatus($_id: ID!, $status: Boolean!) {
    changeDepartmentStatus(_id: $_id, status: $status) {
      ok
      message
    }
  }
`
