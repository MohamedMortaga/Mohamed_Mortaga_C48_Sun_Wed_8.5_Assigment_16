import mongoose, { HydratedDocument, Types } from "mongoose";
import { FriendRequestStatusEnum } from "../../common/enums/friendRequest.enum";
import { IFriendRequest } from "../../common/interface/friendRequest.interface";

const friendRequestSchema = new mongoose.Schema<IFriendRequest>(
  {
    senderId: {
      type: Types.ObjectId,
      ref: "Users",
      required: true,
    },
    receiverId: {
      type: Types.ObjectId,
      ref: "Users",
      required: true,
    },
    note: String,
    status: {
      type: Number,
      enum: FriendRequestStatusEnum,
      default: FriendRequestStatusEnum.PENDING,
    },
  },
  {
    timestamps: true,
    optimisticConcurrency: true,
    toJSON: {
      virtuals: true,
    },

    strictQuery: true,
  },
);

const friendRequestModel = mongoose.model<IFriendRequest>(
  "FriendRequests",
  friendRequestSchema,
);

export type HIFriendRequest = HydratedDocument<IFriendRequest>;
export default friendRequestModel;
