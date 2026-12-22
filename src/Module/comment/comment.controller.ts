import { Request, Router } from "express";
import auth from "../../Middleware/authentication.middleware";
import responseFormatter from "../../Middleware/response.middleware";
import validation from "../../Middleware/validation.middleware";
import { handleFileMiddleware } from "../../Middleware/multer.middleware";
import localUpload from "../../common/multer/multer.config";
import { FileTypesEnum } from "../../common/enums/multer.enum";
import { MulterFileType } from "../../common/types/multer.type";
import commentService from "./comment.service";
import {
  createCommentSchema,
  createReplyCommentSchema,
} from "./comment.validation";

const commentRouter = Router();

commentRouter.post(
  "/create-comment/:postId",
  auth(),
  handleFileMiddleware({
    multerMiddleware: localUpload({
      acceptedFileTypes: [...FileTypesEnum.image, ...FileTypesEnum.pdf],
      fileSize: 5,
    }).array("attachments", 5),
    folderName: "Comment",
    acceptedFileTypes: [...FileTypesEnum.image, ...FileTypesEnum.pdf],
  }),
  validation(createCommentSchema),
  responseFormatter(async (req: Request) => {
    const result = await commentService.createComment(
      // postId from the route param (createComment's first argument)
      req.params.postId as string,
      req.body,
      req.user,
      req.files as MulterFileType[],
    );
    return { data: result };
  }),
);

commentRouter.post(
  "/create-reply/:postId/:commentId",
  auth(),
  handleFileMiddleware({
    multerMiddleware: localUpload({
      acceptedFileTypes: [...FileTypesEnum.image, ...FileTypesEnum.pdf],
      fileSize: 5,
    }).array("attachments", 5),
    folderName: "Comment",
    acceptedFileTypes: [...FileTypesEnum.image, ...FileTypesEnum.pdf],
  }),
  validation(createReplyCommentSchema),
  responseFormatter(async (req: Request) => {
    const result = await commentService.createReply(
      req.params.postId as string,
      req.params.commentId as string,
      req.body,
      req.user,
      req.files as MulterFileType[],
    );
    return { data: result };
  }),
);

commentRouter.get(
  "/:postId",
  auth(),
  // validation(createCommentSchema),
  responseFormatter(async (req: Request) => {
    const result = await commentService.getComments(
      req.params.postId as string,
      req.user,
    );
    return { data: result };
  }),
);

export default commentRouter;
