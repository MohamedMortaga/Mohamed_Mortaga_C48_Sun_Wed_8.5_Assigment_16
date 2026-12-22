import z from "zod";
import { createCommentSchema } from "./comment.validation";

export type createCommentDTO = z.infer<ReturnType<typeof createCommentSchema>>;
