import { GraphQLObjectType, GraphQLSchema } from "graphql";
import userSchemaGql from "../Module/User/gql/user.schema.gql";
import postSchemaGql from "../Module/post/gql/post.schema.gql";

const query = new GraphQLObjectType({
  name: "query",
  fields: {
    ...userSchemaGql.registerQuery(),
    ...postSchemaGql.registerQuery(),
  },
});

const mutation = new GraphQLObjectType({
  name: "mutation",
  fields: {
    ...userSchemaGql.registerMutation(),
  },
});

export default new GraphQLSchema({ query, mutation });
