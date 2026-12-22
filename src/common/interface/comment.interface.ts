import { PrivacyEnum, ReactionEnum } from "../enums/post.enum";
import { Id } from "../types/system.type";
import { IReaction } from "./post.interface";

export interface IComment {
  postId: Id;
  commentId: Id;
  content: string;
  attachments: string[];
  createdBy: Id;
  folderId: string;
  mentions: Id[];
  reactions: IReaction[];
  createdAt: string;
  updatedAt: string;
}
