import { FriendRequestStatusEnum } from "../enums/friendRequest.enum";
import { Id } from "../types/system.type";

export interface IFriendRequest {
  senderId: Id;
  receiverId: Id;
  note?: string;
  status: FriendRequestStatusEnum;
  createdAt: string;
  updatedAt: string;
}
