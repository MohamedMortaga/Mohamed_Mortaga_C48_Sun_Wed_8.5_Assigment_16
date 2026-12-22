import * as z from "zod";
import { SystemLanguageEnum } from "../../common/enums/system.enum";
import { validationFields } from "../../common/validation";
import { PrivacyEnum, ReactionEnum } from "../../common/enums/post.enum";

export const createCommentSchema = (lang: SystemLanguageEnum) => {
  return z
    .object({
      body: z.object({
        content: z.string().min(5).max(10000).optional(),
        mentions: z.array(validationFields(lang).id).min(1).max(5).optional(),
      }),
      files: z.any().optional(),
      params: z.object({
        postId: validationFields(lang).id,
      }),
    })
    .superRefine((value, ctx) => {
      if (!value.body.content?.length && !value.files?.length) {
        ctx.addIssue({
          code: "custom",
          message: "You need to add Content At least",
        });
      }

      // `value.body.mentions &&` like the instructor's fix in updatePostSchema
      // (without it, a comment with no mentions fails: undefined != 0)
      if (
        value.body.mentions &&
        value.body.mentions?.length != [...new Set(value.body.mentions)].length
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["mentions"],
          message: "There's duplication in mentions",
        });
      }
    });
};

export const createReplyCommentSchema = (lang: SystemLanguageEnum) => {
  return z
    .object({
      body: z.object({
        content: z.string().min(5).max(10000).optional(),
        mentions: z.array(validationFields(lang).id).min(1).max(5).optional(),
      }),
      files: z.any().optional(),
      params: z.object({
        postId: validationFields(lang).id,
        commentId: validationFields(lang).id,
      }),
    })
    .superRefine((value, ctx) => {
      if (!value.body.content?.length && !value.files?.length) {
        ctx.addIssue({
          code: "custom",
          message: "You need to add Content At least",
        });
      }

      if (
        value.body.mentions &&
        value.body.mentions?.length != [...new Set(value.body.mentions)].length
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["mentions"],
          message: "There's duplication in mentions",
        });
      }
    });
};
