import { gql } from "@apollo/client"

export const FETCH_REQUEST = gql`
  query FetchRequest($_id: ID!) {
    fetchRequest(_id: $_id) {
      _id
      isGuest
      guestName
      gatepassType
      isBusinessTrip
      expectedDeparture
      expectedReturn
      actualDeparture
      actualReturn
      requestStatus
      createdAt
      updatedAt
      createdBy {
        _id
        firstName
        lastName
      }
      createdFor {
        _id
        firstName
        lastName
      }
      startingBranch {
        _id
        name
      }
      purposes {
        destination
        reason
      }
      items {
        name
        quantity
        uom
        return
      }
      vehicle {
        _id
        name
        plateNumber
      }
      approvedBy {
        pass
        user {
          _id
          firstName
          lastName
        }
      }
      endorsedBy {
        pass
        user {
          _id
          firstName
          lastName
        }
      }
      rejectedBy {
        _id
        firstName
        lastName
      }
      pendingApprovers {
        itinerary {
          _id
          firstName
          lastName
        }
        vehicle {
          _id
          firstName
          lastName
        }
        sick_leave {
          _id
          firstName
          lastName
        }
        emergency {
          _id
          firstName
          lastName
        }
      }
      pendingEndorsers {
        itinerary {
          _id
          firstName
          lastName
        }
        vehicle {
          _id
          firstName
          lastName
        }
        sick_leave {
          _id
          firstName
          lastName
        }
        emergency {
          _id
          firstName
          lastName
        }
      }
    }
  }
`

export const FETCH_ALL_REQUESTS = gql`
  query FetchAllRequests {
    fetchRequests {
      _id
      isGuest
      guestName
      gatepassType
      isBusinessTrip
      expectedDeparture
      expectedReturn
      actualDeparture
      actualReturn
      requestStatus
      createdAt
      updatedAt
      createdBy {
        _id
        firstName
        lastName
      }
      createdFor {
        _id
        firstName
        lastName
      }
      startingBranch {
        _id
        name
      }
      purposes {
        destination
        reason
      }
      items {
        name
        quantity
        uom
        return
      }
      vehicle {
        _id
        name
        plateNumber
      }
      approvedBy {
        pass
        user {
          _id
          firstName
          lastName
        }
      }
      endorsedBy {
        pass
        user {
          _id
          firstName
          lastName
        }
      }
      rejectedBy {
        _id
        firstName
        lastName
      }
    }
  }
`

export const FETCH_ACTIVE_REQUESTS_WITH_VEHICLES = gql`
  query FetchActiveRequestsWithVehicles {
    fetchActiveRequestsWithVehicles {
      _id
      isGuest
      guestName
      gatepassType
      isBusinessTrip
      expectedDeparture
      expectedReturn
      actualDeparture
      actualReturn
      requestStatus
      createdAt
      updatedAt
      createdBy {
        firstName
        lastName
      }
      createdFor {
        firstName
        lastName
      }
      startingBranch {
        name
      }
      purposes {
        destination
        reason
      }
      vehicle {
        name
        plateNumber
      }
    }
  }
`

export const FETCH_REQUEST_TABLE = gql`
  query FetchRequestTable(
    $userId: ID
    $type: TableType
    $first: Int
    $after: ID
    $search: String
    $filter: [Filter]
    $sort: Sort
  ) {
    fetchRequestTable(
      userId: $userId
      type: $type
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
          isGuest
          guestName
          gatepassType
          isBusinessTrip
          expectedDeparture
          requestStatus
          updatedAt
          createdBy {
            _id
            firstName
            lastName
          }
          createdFor {
            _id
            firstName
            lastName
          }
          startingBranch {
            _id
            name
          }
          purposes {
            destination
            reason
          }
          items {
            name
            quantity
            uom
            return
          }
          vehicle {
            _id
            name
            plateNumber
          }
          approvedBy {
            pass
            user {
              _id
              firstName
              lastName
            }
          }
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

export const FETCH_PENDING_COUNT_BY_USER = gql`
  query FetchPendingCountByUser($_id: ID!) {
    fetchPendingCountByUser(_id: $_id) {
      approvals
      endorsements
    }
  }
`
