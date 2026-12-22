import { PrivacyEnum, ReactionEnum } from "../enums/post.enum";
import { Id } from "../types/system.type";

export interface IReaction {
  reaction: ReactionEnum;
  createdBy: Id;
  createdAt: string;
  updatedAt: string;
}

export interface IPost {
  content: string;
  attachments: string[];
  createdBy: Id;
  folderId: string;
  mentions: Id[];
  sharedBy: Id[];
  reactions: IReaction[];
  privacy: PrivacyEnum;
  allowShare: boolean;
  createdAt: string;
  updatedAt: string;
}
