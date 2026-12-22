"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.setUser = exports.getUser = void 0;
const graphql_1 = require("graphql");
exports.getUser = {
    gender: {
        type: graphql_1.GraphQLString,
    },
};
exports.setUser = {
    name: {
        type: graphql_1.GraphQLString,
    },
};
