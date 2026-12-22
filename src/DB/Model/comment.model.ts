import mongoose, { HydratedDocument, Types } from "mongoose";
import { IComment } from "../../common/interface/comment.interface";
import { reactionSchema } from "./post.model";

const commentSchema = new mongoose.Schema<IComment>(
  {
    content: {
      type: String,
      required: function (): boolean {
        return !this.attachments.length;
      },
    },
    attachments: [String],

    createdBy: {
      type: Types.ObjectId,
      required: true,
      ref: "Users",
    },

    postId: {
      type: Types.ObjectId,
      required: true,
      // "Posts" (video has "Users") => populate("postId") in getComments finds the post
      ref: "Posts",
    },

    commentId: {
      type: Types.ObjectId,
      ref: "Comments",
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

commentSchema.virtual("replies", {
  localField: "_id",
  foreignField: "commentId",
  ref: "Comments",
});

const commentModel = mongoose.model<IComment>("Comments", commentSchema);

export type HComment = HydratedDocument<IComment>;
export default commentModel;
