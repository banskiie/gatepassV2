import { gql } from "@apollo/client"

export const CREATE_VEHICLE = gql`
  mutation CreateVehicle($input: CreateVehicleInput!) {
    createVehicle(input: $input) {
      ok
      message
    }
  }
`
export const UPDATE_VEHICLE = gql`
  mutation UpdateVehicle($input: UpdateVehicleInput!) {
    updateVehicle(input: $input) {
      ok
      message
    }
  }
`

export const CHANGE_VEHICLE_STATUS = gql`
  mutation ChangeVehicleStatus($_id: ID!, $status: Boolean!) {
    changeVehicleStatus(_id: $_id, status: $status) {
      ok
      message
    }
  }
`
