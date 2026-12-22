import z from "zod";
import {
  logoutSchema,
  sendFriendRequestSchema,
  uploadAssistPreSignSchema,
} from "./user.validation";

export type LogoutDTO = z.infer<ReturnType<typeof logoutSchema>>;

export type UploadAssistPreSignDTO = z.infer<
  ReturnType<typeof uploadAssistPreSignSchema>
>;
export type SendFriendRequestDTO = z.infer<
  ReturnType<typeof sendFriendRequestSchema>
>;
