import * as z from "zod";
import {
  LogoutActionEnum,
  SystemLanguageEnum,
} from "../../common/enums/system.enum";
import { validationFields } from "../../common/validation";

export const logoutSchema = (lang: SystemLanguageEnum) => {
  return z.object({
    body: z.object({
      // 0 => this device only, 1 => all devices
      action: z.enum(LogoutActionEnum),
    }),
  });
};

export const uploadAssistPreSignSchema = (lang: SystemLanguageEnum) => {
  return z.object({
    body: z.object({
      ContentType: z.string(),
      originalName: z.string(),
    }),
  });
};

export const sendFriendRequestSchema = (lang: SystemLanguageEnum) => {
  return z.object({
    body: z.object({
      personId: validationFields(lang).id,
      note: z.string().min(3).max(200),
    }),
  });
};

export const acceptFriendRequestSchema = (lang: SystemLanguageEnum) => {
  return z.object({
    params: z.object({
      requestId: validationFields(lang).id,
    }),
  });
};

// GraphQL args come flat (no body/params/query wrapper)
export const getUserSchemaGQL = (lang: SystemLanguageEnum) => {
  return z.object({
    gender: z.enum(["male", "female"]).optional(),
  });
};
