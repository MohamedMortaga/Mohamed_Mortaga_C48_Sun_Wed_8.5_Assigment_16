import mongoose, { HydratedDocument, Types } from "mongoose";
import { IPost, IReaction } from "../../common/interface/post.interface";
import { PrivacyEnum, ReactionEnum } from "../../common/enums/post.enum";

export const reactionSchema = new mongoose.Schema<IReaction>(
  {
    reaction: {
      type: Number,
      enum: ReactionEnum,
    },
    createdBy: {
      type: Types.ObjectId,
      required: true,
      ref: "Users",
    },
  },
  {
    timestamps: true,
  },
);

const postSchema = new mongoose.Schema<IPost>(
  {
    content: {
      type: String,
      required: function (): boolean {
        return !this.attachments.length;
      },
    },
    attachments: [String],
    allowShare: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: Types.ObjectId,
      required: true,
      ref: "Users",
    },

    mentions: [
      {
        type: Types.ObjectId,
        ref: "Users",
      },
    ],

    sharedBy: [
      {
        type: Types.ObjectId,
        ref: "Users",
      },
    ],

    privacy: {
      type: Number,
      enum: PrivacyEnum,
      default: PrivacyEnum.PUBLIC,
    },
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

const postModel = mongoose.model<IPost>("Posts", postSchema);

export type HPost = HydratedDocument<IPost>;
export default postModel;
