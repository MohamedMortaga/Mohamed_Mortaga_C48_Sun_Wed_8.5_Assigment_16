import z from "zod";
import {
  createPostSchema,
  timeLineSchema,
  updatePostSchema,
} from "./post.validation";

export type CreatePostDTO = z.infer<ReturnType<typeof createPostSchema>>;
export type UpdatePostDTO = z.infer<ReturnType<typeof updatePostSchema>>;
export type timeLineDTO = z.infer<ReturnType<typeof timeLineSchema>>;
