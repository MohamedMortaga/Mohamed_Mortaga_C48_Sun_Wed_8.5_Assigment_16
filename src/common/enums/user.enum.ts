import { GraphQLEnumType } from "graphql";

export enum GenderEnum {
  MALE,
  FEMALE,
}

export const GenderGQLEnum = new GraphQLEnumType({
  name: "Gender_enum",
  values: {
    MALE: { value: 0 },
    FEMALE: { value: 1 },
  },
});

export enum RoleEnum {
  USER,
  ADMIN,
}

export const RoleGQLEnum = new GraphQLEnumType({
  name: "Role_enum",
  values: {
    USER: { value: 0 },
    ADMIN: { value: 1 },
  },
});

export enum ProviderEnum {
  SYSTEM,
  GOOGLE,
}

export const ProviderGQLEnum = new GraphQLEnumType({
  name: "Provider_enum",
  values: {
    SYSTEM: { value: 0 },
    GOOGLE: { value: 1 },
  },
});

export enum AccountStatusEnum {
  ARCHIVE,
  ACTIVE,
  BANNED,
}

export const AccountGQLEnum = new GraphQLEnumType({
  name: "Account_enum",
  values: {
    ARCHIVE: { value: 0 },
    ACTIVE: { value: 1 },
    BANNED: { value: 2 },
  },
});

// numeric TS enums also hold reverse keys ("MALE", "FEMALE"...) => keep numbers only
export const enumValues = (e: object): number[] =>
  Object.values(e).filter((v) => typeof v === "number");
