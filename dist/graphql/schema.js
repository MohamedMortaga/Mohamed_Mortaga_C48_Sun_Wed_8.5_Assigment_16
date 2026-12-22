"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const graphql_1 = require("graphql");
const user_schema_gql_1 = __importDefault(require("../Module/User/gql/user.schema.gql"));
const post_schema_gql_1 = __importDefault(require("../Module/post/gql/post.schema.gql"));
const query = new graphql_1.GraphQLObjectType({
    name: "query",
    fields: {
        ...user_schema_gql_1.default.registerQuery(),
        ...post_schema_gql_1.default.registerQuery(),
    },
});
const mutation = new graphql_1.GraphQLObjectType({
    name: "mutation",
    fields: {
        ...user_schema_gql_1.default.registerMutation(),
    },
});
exports.default = new graphql_1.GraphQLSchema({ query, mutation });
