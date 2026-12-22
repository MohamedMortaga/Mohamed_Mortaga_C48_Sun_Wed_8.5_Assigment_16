"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const graphql_1 = require("graphql");
function ToGQLException(exception) {
    throw new graphql_1.GraphQLError(exception.message, {
        extensions: {
            status: exception.status,
            stack: exception.stack,
            cause: exception.cause,
        },
    });
}
exports.default = ToGQLException;
