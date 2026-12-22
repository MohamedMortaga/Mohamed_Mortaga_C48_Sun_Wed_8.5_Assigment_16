import z from "zod";
import { getChatSchema, sendMessageSchema, createGroupSchema, sendGroupMessageSchema } from "./chat.validation";

export type GetChatDTO = z.infer<ReturnType<typeof getChatSchema>>;
export type SendMessageDTO = z.infer<ReturnType<typeof sendMessageSchema>>;

export type CreateGroupDTO = z.infer<ReturnType<typeof createGroupSchema>>["body"];
export type SendGroupMessageDTO = z.infer<ReturnType<typeof sendGroupMessageSchema>>;
