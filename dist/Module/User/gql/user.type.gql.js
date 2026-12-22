"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.setUser = exports.userType = void 0;
const graphql_1 = require("graphql");
const user_enum_1 = require("../../../common/enums/user.enum");
exports.userType = new graphql_1.GraphQLObjectType({
    name: "user_type",
    fields() {
        return {
            _id: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLID) },
            firstName: { type: graphql_1.GraphQLString },
            lastName: { type: graphql_1.GraphQLString },
            username: { type: graphql_1.GraphQLString },
            extra: {
                type: graphql_1.GraphQLString,
                resolve: (parent) => {
                    console.log({ parent });
                    return parent.firstName + " " + parent.lastName + " extra";
                },
            },
            email: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
            password: { type: graphql_1.GraphQLString },
            phone: { type: graphql_1.GraphQLString },
            gender: { type: user_enum_1.GenderGQLEnum },
            role: { type: user_enum_1.RoleGQLEnum },
            provider: { type: user_enum_1.ProviderGQLEnum },
            status: { type: user_enum_1.AccountGQLEnum },
            DOB: { type: graphql_1.GraphQLString },
            confirmEmail: { type: graphql_1.GraphQLBoolean },
            profilePicPath: { type: graphql_1.GraphQLString },
            coverPicsPath: { type: new graphql_1.GraphQLList(graphql_1.GraphQLString) },
            changeCredentialTime: { type: graphql_1.GraphQLString },
            friends: { type: new graphql_1.GraphQLList(exports.userType) },
            changedStatusAt: { type: graphql_1.GraphQLString },
        };
    },
});
exports.setUser = graphql_1.GraphQLString;
