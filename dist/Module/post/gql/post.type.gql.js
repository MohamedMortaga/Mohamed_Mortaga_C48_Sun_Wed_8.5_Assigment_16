"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPostByIdType = void 0;
const graphql_1 = require("graphql");
const user_type_gql_1 = require("../../User/gql/user.type.gql");
const post_enum_1 = require("../../../common/enums/post.enum");
const reactionType = new graphql_1.GraphQLObjectType({
    name: "reaction_type",
    fields() {
        return {
            _id: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLID) },
            reaction: { type: post_enum_1.ReactionGQLEnum },
            createdBy: { type: user_type_gql_1.userType },
            createdAt: { type: graphql_1.GraphQLString },
            updatedAt: { type: graphql_1.GraphQLString },
        };
    },
});
exports.getPostByIdType = new graphql_1.GraphQLObjectType({
    name: "post_type",
    fields() {
        return {
            _id: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLID) },
            content: { type: graphql_1.GraphQLString },
            attachments: { type: new graphql_1.GraphQLList(graphql_1.GraphQLString) },
            folderId: { type: graphql_1.GraphQLString },
            //   createdBy: { type: new GraphQLList(userType) },
            createdBy: { type: user_type_gql_1.userType },
            mentions: { type: new graphql_1.GraphQLList(user_type_gql_1.userType) },
            sharedBy: { type: new graphql_1.GraphQLList(user_type_gql_1.userType) },
            privacy: { type: post_enum_1.PrivacyGQLEnum },
            reactions: { type: new graphql_1.GraphQLList(reactionType) },
            allowShare: { type: graphql_1.GraphQLBoolean },
            createdAt: { type: graphql_1.GraphQLString },
            updatedAt: { type: graphql_1.GraphQLString },
        };
    },
});
