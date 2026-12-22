import mongoose, { HydratedDocument, Types } from "mongoose";
import { IChat } from "../../../common/interface/chat.interface";
import { ChatTypeEnum } from "../../../common/enums/chat.enum";

const chatSchema = new mongoose.Schema<IChat>(
  {
    participants: {
      type: [Types.ObjectId],
      required: true,
      ref: "Users",
    },

    groupName: {
      type: String,
      // "required" (video has "require", which mongoose ignores)
      required: function (this: IChat): boolean {
        return this.type === ChatTypeEnum.GROUP;
      },
    },
    groupImage: String,

    type: {
      type: Number,
      enum: ChatTypeEnum,
      default: ChatTypeEnum.PRIVATE,
    },
    createdBy: {
      type: Types.ObjectId,
      required: true,
      ref: "Users",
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

const chatModel = mongoose.model<IChat>("Chat", chatSchema);

export type HChat = HydratedDocument<IChat>;
export default chatModel;
