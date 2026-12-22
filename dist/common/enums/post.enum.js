"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReactionGQLEnum = exports.ReactionEnum = exports.PrivacyGQLEnum = exports.PrivacyEnum = void 0;
const graphql_1 = require("graphql");
var PrivacyEnum;
(function (PrivacyEnum) {
    PrivacyEnum[PrivacyEnum["PUBLIC"] = 0] = "PUBLIC";
    PrivacyEnum[PrivacyEnum["PRIVATE"] = 1] = "PRIVATE";
    PrivacyEnum[PrivacyEnum["FRIENDS"] = 2] = "FRIENDS";
})(PrivacyEnum || (exports.PrivacyEnum = PrivacyEnum = {}));
exports.PrivacyGQLEnum = new graphql_1.GraphQLEnumType({
    name: "Privacy_enum",
    values: {
        PUBLIC: { value: 0 },
        PRIVATE: { value: 1 },
        FRIENDS: { value: 2 },
    },
});
var ReactionEnum;
(function (ReactionEnum) {
    ReactionEnum[ReactionEnum["LIKE"] = 0] = "LIKE";
    ReactionEnum[ReactionEnum["HAHA"] = 1] = "HAHA";
    ReactionEnum[ReactionEnum["SAD"] = 2] = "SAD";
    ReactionEnum[ReactionEnum["CARE"] = 3] = "CARE";
})(ReactionEnum || (exports.ReactionEnum = ReactionEnum = {}));
exports.ReactionGQLEnum = new graphql_1.GraphQLEnumType({
    name: "Reaction_enum",
    values: {
        LIKE: { value: 0 },
        HAHA: { value: 1 },
        SAD: { value: 2 },
        CARE: { value: 3 },
    },
});
