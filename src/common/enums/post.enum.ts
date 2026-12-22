import { GraphQLEnumType } from "graphql";

export enum PrivacyEnum {
  PUBLIC,
  PRIVATE,
  FRIENDS,
}

export const PrivacyGQLEnum = new GraphQLEnumType({
  name: "Privacy_enum",
  values: {
    PUBLIC: { value: 0 },
    PRIVATE: { value: 1 },
    FRIENDS: { value: 2 },
  },
});

export enum ReactionEnum {
  LIKE,
  HAHA,
  SAD,
  CARE,
}

export const ReactionGQLEnum = new GraphQLEnumType({
  name: "Reaction_enum",
  values: {
    LIKE: { value: 0 },
    HAHA: { value: 1 },
    SAD: { value: 2 },
    CARE: { value: 3 },
  },
});
