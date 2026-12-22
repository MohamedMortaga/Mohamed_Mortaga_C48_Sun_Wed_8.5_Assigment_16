import mongoose, { HydratedDocument, Types } from "mongoose";
import { IMessage } from "../../../common/interface/chat.interface";
import { reactionSchema } from "../post.model";

const messageSchema = new mongoose.Schema<IMessage>(
  {
    content: {
      type: String,
      required: function (this: IMessage): boolean {
        return !this.attachments.length;
      },
    },
    attachments: [String],

    createdBy: {
      type: Types.ObjectId,
      required: true,
      ref: "Users",
    },

    chatId: {
      type: Types.ObjectId,
      required: true,
      ref: "Chat",
    },
    seen: [{ at: Date, by: { type: Types.ObjectId, ref: "Users" } }],

    messageId: {
      type: Types.ObjectId,
      ref: "Message",
    },

    mentions: [
      {
        type: Types.ObjectId,
        ref: "Users",
      },
    ],

    reactions: [reactionSchema],

    folderId: String,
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

messageSchema.virtual("replies", {
  localField: "_id",
  foreignField: "messageId",
  ref: "Message",
});

const messageModel = mongoose.model<IMessage>("Message", messageSchema);

export type HMessage = HydratedDocument<IMessage>;
export default messageModel;
