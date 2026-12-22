import mongoose from "mongoose";
import { IUser } from "./user.interface";
import { ChatTypeEnum } from "../enums/chat.enum";
import { Id } from "../types/system.type";
import { IReaction } from "./post.interface";

export interface IChat {
  participants: mongoose.Types.ObjectId[] | IUser[];

  createdBy: mongoose.Types.ObjectId | IUser;
  type: ChatTypeEnum;

  // group
  groupName: string;
  groupImage: string;

  createdAt: string;
  updateAt: string;
}

export interface IMessage {
  chatId: Id;
  messageId: Id;
  content: string;
  attachments: string[];
  createdBy: Id;
  folderId: string;
  mentions: Id[];
  reactions: IReaction[];
  createdAt: string;
  updatedAt: string;

  seen: { at: string; by: mongoose.Types.ObjectId | IUser }[];
}
