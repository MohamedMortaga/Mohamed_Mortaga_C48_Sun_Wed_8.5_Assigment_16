import {
  GraphQLBoolean,
  GraphQLID,
  GraphQLList,
  GraphQLNonNull,
  GraphQLObjectType,
  GraphQLString,
} from "graphql";
import {
  AccountGQLEnum,
  GenderGQLEnum,
  ProviderGQLEnum,
  RoleGQLEnum,
} from "../../../common/enums/user.enum";
import { IUser } from "../../../common/interface/user.interface";

export const userType: GraphQLObjectType = new GraphQLObjectType({
  name: "user_type",

  fields() {
    return {
      _id: { type: new GraphQLNonNull(GraphQLID) },
      firstName: { type: GraphQLString },
      lastName: { type: GraphQLString },
      username: { type: GraphQLString },
      extra: {
        type: GraphQLString,
        resolve: (parent: IUser) => {
          console.log({ parent });

          return parent.firstName + " " + parent.lastName + " extra";
        },
      },
      email: { type: new GraphQLNonNull(GraphQLString) },
      password: { type: GraphQLString },
      phone: { type: GraphQLString },
      gender: { type: GenderGQLEnum },
      role: { type: RoleGQLEnum },
      provider: { type: ProviderGQLEnum },
      status: { type: AccountGQLEnum },
      DOB: { type: GraphQLString },
      confirmEmail: { type: GraphQLBoolean },
      profilePicPath: { type: GraphQLString },
      coverPicsPath: { type: new GraphQLList(GraphQLString) },
      changeCredentialTime: { type: GraphQLString },
      friends: { type: new GraphQLList(userType) },
      changedStatusAt: { type: GraphQLString },
    };
  },
});

export const setUser = GraphQLString;
