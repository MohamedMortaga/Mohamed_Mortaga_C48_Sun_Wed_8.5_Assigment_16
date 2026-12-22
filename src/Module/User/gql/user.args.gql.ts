import { GraphQLString } from "graphql";

export const getUser = {
  gender: {
    type: GraphQLString,
  },
};

export const setUser = {
  name: {
    type: GraphQLString,
  },
};
