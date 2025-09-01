import gql from "graphql-tag"

const testTypeDefs = gql`
  type Subscription {
    testChange: String
  }
`

export default testTypeDefs
