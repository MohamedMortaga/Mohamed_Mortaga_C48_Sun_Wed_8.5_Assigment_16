import { Request, Response, Router } from "express";
import userService from "./user.service";
import responseFormatter from "../../Middleware/response.middleware";
import auth from "../../Middleware/authentication.middleware";
import validation from "../../Middleware/validation.middleware";
import { TokenTypeEnum } from "../../common/enums/token.enum";
import {
  logoutSchema,
  sendFriendRequestSchema,
  acceptFriendRequestSchema,
  uploadAssistPreSignSchema,
} from "./user.validation";
import localUpload from "../../common/multer/multer.config";
import { handleFileMiddleware } from "../../Middleware/multer.middleware";
import { FileTypesEnum } from "../../common/enums/multer.enum";
import { MulterFileType } from "../../common/types/multer.type";

const userRouter = Router();

userRouter.get(
  "/get-profile",
  auth(),
  responseFormatter(async (req: Request, res: Response) => {
    const result = await userService.getProfile(req.user);

    return { data: result };
  }),
);

userRouter.post(
  "/rotate-token",
  auth(TokenTypeEnum.REFRESH),
  responseFormatter(async (req: Request, res: Response) => {
    const result = await userService.rotateToken(req.payload, req.user);

    return { data: result };
  }),
);

userRouter.post(
  "/logout",
  auth(),
  validation(logoutSchema),
  responseFormatter(async (req: Request, res: Response) => {
    const result = await userService.logout(
      req.payload,
      req.user,
      req.validateData.body.action,
    );

    return { data: result };
  }),
);

userRouter.post(
  "/upload-profile-pic",
  auth(),
  handleFileMiddleware({
    multerMiddleware: localUpload({
      acceptedFileTypes: FileTypesEnum.image,
      fileSize: 100,
    }).single("profile-pic"),
    folderName: "User",
    acceptedFileTypes: FileTypesEnum.image,
  }),
  responseFormatter(async (req: Request, res: Response) => {
    const result = await userService.uploadProfile(
      req.file as MulterFileType,
      req.user,
    );

    return { data: result };
  }),
);

userRouter.post(
  "/general-profile-pic-url",
  auth(),
  validation(uploadAssistPreSignSchema),
  responseFormatter(async (req: Request, res: Response) => {
    const url = await userService.generatePreSignUploadProfile(
      req.body,
      req.user,
    );
    return { data: url };
  }),
);

userRouter.post(
  "/send-friend-request",
  auth(),
  validation(sendFriendRequestSchema),
  responseFormatter(async (req: Request) => {
    await userService.sendRequest(req.body, req.user);
  }),
);

userRouter.post(
  "/accept-friend-request/:requestId",
  auth(),
  validation(acceptFriendRequestSchema),
  responseFormatter(async (req: Request) => {
    await userService.acceptRequest(req.params.requestId as string, req.user);
  }),
);

userRouter.post(
  "/upload-cover-pic",
  auth(),
  handleFileMiddleware({
    multerMiddleware: localUpload({
      acceptedFileTypes: FileTypesEnum.image,
      fileSize: 5,
    }).array("cover-pic"), // array (not single) => req.files
    folderName: "User",
    acceptedFileTypes: FileTypesEnum.image,
  }),
  responseFormatter(async (req: Request, res: Response) => {
    const result = await userService.uploadCover(
      req.files as MulterFileType[],
      req.user,
    );

    return { data: result };
  }),
);

export default userRouter;
