"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.enumValues = exports.AccountGQLEnum = exports.AccountStatusEnum = exports.ProviderGQLEnum = exports.ProviderEnum = exports.RoleGQLEnum = exports.RoleEnum = exports.GenderGQLEnum = exports.GenderEnum = void 0;
const graphql_1 = require("graphql");
var GenderEnum;
(function (GenderEnum) {
    GenderEnum[GenderEnum["MALE"] = 0] = "MALE";
    GenderEnum[GenderEnum["FEMALE"] = 1] = "FEMALE";
})(GenderEnum || (exports.GenderEnum = GenderEnum = {}));
exports.GenderGQLEnum = new graphql_1.GraphQLEnumType({
    name: "Gender_enum",
    values: {
        MALE: { value: 0 },
        FEMALE: { value: 1 },
    },
});
var RoleEnum;
(function (RoleEnum) {
    RoleEnum[RoleEnum["USER"] = 0] = "USER";
    RoleEnum[RoleEnum["ADMIN"] = 1] = "ADMIN";
})(RoleEnum || (exports.RoleEnum = RoleEnum = {}));
exports.RoleGQLEnum = new graphql_1.GraphQLEnumType({
    name: "Role_enum",
    values: {
        USER: { value: 0 },
        ADMIN: { value: 1 },
    },
});
var ProviderEnum;
(function (ProviderEnum) {
    ProviderEnum[ProviderEnum["SYSTEM"] = 0] = "SYSTEM";
    ProviderEnum[ProviderEnum["GOOGLE"] = 1] = "GOOGLE";
})(ProviderEnum || (exports.ProviderEnum = ProviderEnum = {}));
exports.ProviderGQLEnum = new graphql_1.GraphQLEnumType({
    name: "Provider_enum",
    values: {
        SYSTEM: { value: 0 },
        GOOGLE: { value: 1 },
    },
});
var AccountStatusEnum;
(function (AccountStatusEnum) {
    AccountStatusEnum[AccountStatusEnum["ARCHIVE"] = 0] = "ARCHIVE";
    AccountStatusEnum[AccountStatusEnum["ACTIVE"] = 1] = "ACTIVE";
    AccountStatusEnum[AccountStatusEnum["BANNED"] = 2] = "BANNED";
})(AccountStatusEnum || (exports.AccountStatusEnum = AccountStatusEnum = {}));
exports.AccountGQLEnum = new graphql_1.GraphQLEnumType({
    name: "Account_enum",
    values: {
        ARCHIVE: { value: 0 },
        ACTIVE: { value: 1 },
        BANNED: { value: 2 },
    },
});
// numeric TS enums also hold reverse keys ("MALE", "FEMALE"...) => keep numbers only
const enumValues = (e) => Object.values(e).filter((v) => typeof v === "number");
exports.enumValues = enumValues;
