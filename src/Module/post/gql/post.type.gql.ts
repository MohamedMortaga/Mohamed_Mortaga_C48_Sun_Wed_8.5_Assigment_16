import {
  GraphQLBoolean,
  GraphQLID,
  GraphQLList,
  GraphQLNonNull,
  GraphQLObjectType,
  GraphQLString,
} from "graphql";
import { userType } from "../../User/gql/user.type.gql";
import {
  PrivacyGQLEnum,
  ReactionGQLEnum,
} from "../../../common/enums/post.enum";

const reactionType: GraphQLObjectType = new GraphQLObjectType({
  name: "reaction_type",

  fields() {
    return {
      _id: { type: new GraphQLNonNull(GraphQLID) },
      reaction: { type: ReactionGQLEnum },
      createdBy: { type: userType },
      createdAt: { type: GraphQLString },
      updatedAt: { type: GraphQLString },
    };
  },
});

export const getPostByIdType: GraphQLObjectType = new GraphQLObjectType({
  name: "post_type",

  fields() {
    return {
      _id: { type: new GraphQLNonNull(GraphQLID) },
      content: { type: GraphQLString },
      attachments: { type: new GraphQLList(GraphQLString) },
      folderId: { type: GraphQLString },
      //   createdBy: { type: new GraphQLList(userType) },
      createdBy: { type: userType },
      mentions: { type: new GraphQLList(userType) },
      sharedBy: { type: new GraphQLList(userType) },
      privacy: { type: PrivacyGQLEnum },
      reactions: { type: new GraphQLList(reactionType) },
      allowShare: { type: GraphQLBoolean },
      createdAt: { type: GraphQLString },
      updatedAt: { type: GraphQLString },
    };
  },
});
