import { GraphQLString } from "graphql";
import * as userTypes from "./user.type.gql";
import * as userArgs from "./user.args.gql";
import userResolver from "./user.resolver";

export class UserGQLSchema {
  registerQuery() {
    return {
      getUser: {
        type: userTypes.userType,
        args: userArgs.getUser,
        resolve: userResolver.getProfile,
      },
      getUser2: {
        type: GraphQLString,
        args: {
          gender: {
            type: GraphQLString,
          },
        },
        resolve: async () => {
          return "User";
        },
      },
    };
  }

  registerMutation() {
    return {
      setUser: {
        type: userTypes.setUser,
        args: userArgs.setUser,
        resolve: async () => {
          return "User";
        },
      },
    };
  }
}

export default new UserGQLSchema();
