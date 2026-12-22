import * as z from "zod";
import { SystemLanguageEnum } from "../../common/enums/system.enum";
import { validationFields } from "../../common/validation";
import { PrivacyEnum, ReactionEnum } from "../../common/enums/post.enum";

export const createPostSchema = (lang: SystemLanguageEnum) => {
  return z
    .object({
      body: z.object({
        content: z.string().min(5).max(10000).optional(),
        mentions: z.array(validationFields(lang).id).min(1).max(5).optional(),
        // coerce (like updatePostSchema): form-data sends "0" as a string
        privacy: z.coerce.number().optional(),
        allowShare: z
          .stringbool({ truthy: ["true"], falsy: ["false"] })
          .default(true),
      }),
      files: z.any().optional(),
    })
    .superRefine((value, ctx) => {
      if (!value.body.content?.length && !value.files?.length) {
        ctx.addIssue({
          code: "custom",
          message: "You need to add Content At least",
        });
      }

      if (
        value.body.mentions?.length &&
        value.body.mentions.length != [...new Set(value.body.mentions)].length
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["mentions"],
          message: "There's duplication in mentions",
        });
      }
    });
};

export const updatePostSchema = (lang: SystemLanguageEnum) => {
  return z
    .object({
      body: z.object({
        removedAttachments: z.array(z.string()).optional(),
        removedMentions: z.array(z.string()).optional(),
        content: z.string().min(5).max(10000).optional(),
        mentions: z.array(validationFields(lang).id).min(1).max(5).optional(),
        privacy: z.coerce.number().optional(),
        allowShare: z
          .stringbool({ truthy: ["true"], falsy: ["false"] })
          .optional(),
      }),
      params: z.object({
        postId: validationFields(lang).id,
      }),
      files: z.any().optional(),
    })
    .superRefine((value, ctx) => {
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

      if (
        value.body.removedMentions &&
        value.body.removedMentions?.length !=
          [...new Set(value.body.removedMentions)].length
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["removedMentions"],
          message: "There's duplication in removedMentions",
        });
      }

      if (
        value.body.removedAttachments &&
        value.body.removedAttachments?.length !=
          [...new Set(value.body.removedAttachments)].length
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["removedAttachments"],
          message: "There's duplication in removedAttachments",
        });
      }
    });
};

export const timeLineSchema = (lang: SystemLanguageEnum) => {
  return z.object({
    query: z.object({
      page: validationFields(lang).page,
      limit: validationFields(lang).limit,
    }),
  });
};

export const reactSchema = (lang: SystemLanguageEnum) => {
  return z.object({
    params: z.object({
      postId: validationFields(lang).id,
    }),
    body: z.object({
      react: z.literal(Object.values(ReactionEnum)),
    }),
  });
};
