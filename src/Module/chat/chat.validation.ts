import * as z from "zod";
import { SystemLanguageEnum } from "../../common/enums/system.enum";
import { validationFields } from "../../common/validation";

// GET /chat?friendId=...&page=1&limit=20
export const getChatSchema = (lang: SystemLanguageEnum) => {
  return z.object({
    query: z.object({
      friendId: validationFields(lang).id,
      page: z.coerce.number().int().min(1).optional(),
      limit: z.coerce.number().int().min(1).max(100).optional(),
    }),
  });
};

// socket "sendMessage" payload
export const sendMessageSchema = (lang: SystemLanguageEnum) => {
  return z.object({
    content: z.string().trim().min(1).max(2000),
    sendTo: validationFields(lang).id,
  });
};

// POST /chat/create-group
export const createGroupSchema = (lang: SystemLanguageEnum) => {
  return z.object({
    body: z.object({
      groupName: z.string().trim().min(2).max(50),
      participants: z.array(validationFields(lang).id).min(1).max(100),
    }),
  });
};

// socket "sendGroupMessage" payload
export const sendGroupMessageSchema = (lang: SystemLanguageEnum) => {
  return z.object({
    content: z.string().trim().min(1).max(2000),
    groupId: validationFields(lang).id,
  });
};

// GET /chat/group?groupId=...&page=1&limit=20
export const getGroupChatSchema = (lang: SystemLanguageEnum) => {
  return z.object({
    query: z.object({
      groupId: validationFields(lang).id,
      page: z.coerce.number().int().min(1).optional(),
      limit: z.coerce.number().int().min(1).max(100).optional(),
    }),
  });
};
