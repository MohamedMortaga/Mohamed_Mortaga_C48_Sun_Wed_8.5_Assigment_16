import { Request, Response, Router } from "express";
import auth from "../../Middleware/authentication.middleware";
import responseFormatter from "../../Middleware/response.middleware";

import { TokenTypeEnum } from "../../common/enums/token.enum";

import validation from "../../Middleware/validation.middleware";
import { handleFileMiddleware } from "../../Middleware/multer.middleware";
import localUpload from "../../common/multer/multer.config";
import { FileTypesEnum } from "../../common/enums/multer.enum";
import { MulterFileType } from "../../common/types/multer.type";
import postService from "./post.service";
import { timeLineDTO } from "./post.dto";
import { ReactionEnum } from "../../common/enums/post.enum";
import {
  createPostSchema,
  reactSchema,
  timeLineSchema,
  updatePostSchema,
} from "./post.validation";

const postRouter = Router({ caseSensitive: true, strict: true });

postRouter.post(
  "/create-post",
  auth(),
  handleFileMiddleware({
    multerMiddleware: localUpload({
      acceptedFileTypes: [...FileTypesEnum.image, ...FileTypesEnum.pdf],
      fileSize: 5,
    }).array("attachments", 5),
    folderName: "Post",
    acceptedFileTypes: [...FileTypesEnum.image, ...FileTypesEnum.pdf],
  }),
  validation(createPostSchema),
  responseFormatter(async (req: Request) => {
    const result = await postService.createPost(
      req.body,
      req.user,
      req.files as MulterFileType[],
    );
    return { data: result };
  }),
);
postRouter.patch(
  "/:postId",
  auth(),
  handleFileMiddleware({
    multerMiddleware: localUpload({
      acceptedFileTypes: [...FileTypesEnum.image, ...FileTypesEnum.pdf],
      fileSize: 5,
    }).array("attachments", 5),
    folderName: "Post",
    acceptedFileTypes: [...FileTypesEnum.image, ...FileTypesEnum.pdf],
  }),
  validation(updatePostSchema),
  responseFormatter(async (req: Request) => {
    const result = await postService.updatePost(
      req.params.postId as string,
      // validated body (privacy => number, allowShare => boolean):
      // the pipeline update in updatePost doesn't cast, so req.body ("2") would be saved as a string
      req.validateData.body,
      req.user,
      req.files as MulterFileType[],
    );
    return { data: result };
  }),
);

postRouter.get(
  "/timeline",
  auth(),
  validation(timeLineSchema),
  responseFormatter(async (req: Request) => {
    const result = await postService.getTimeline(
      req.query as unknown as timeLineDTO["query"],
      req.user,
    );
    return { data: result };
  }),
);

postRouter.get(
  "/react/:postId",
  auth(),
  validation(reactSchema),
  responseFormatter(async (req: Request) => {
    const result = await postService.react(
      req.params.postId as string,
      req.body.react as unknown as ReactionEnum,
      req.user,
    );
    return { data: result };
  }),
);

export default postRouter;
