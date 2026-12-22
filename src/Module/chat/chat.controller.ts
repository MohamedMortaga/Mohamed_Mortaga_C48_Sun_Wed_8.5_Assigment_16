import { Request, Router } from "express";
import auth from "../../Middleware/authentication.middleware";
import responseFormatter from "../../Middleware/response.middleware";
import validation from "../../Middleware/validation.middleware";
import chatService from "./chat.service";
import {
  createGroupSchema,
  getChatSchema,
  getGroupChatSchema,
} from "./chat.validation";

const chatRouter = Router();

// the conversation between the logged-in user and one friend (paginated)
chatRouter.get(
  "/",
  auth(),
  validation(getChatSchema),
  responseFormatter(async (req: Request) => {
    const result = await chatService.getChatPrivate(
      req.validateData.query,
      req.user,
    );
    return { data: result };
  }),
);

// create a group chat with some of my friends
chatRouter.post(
  "/create-group",
  auth(),
  validation(createGroupSchema),
  responseFormatter(async (req: Request) => {
    const result = await chatService.createGroup(
      req.validateData.body,
      req.user,
    );
    return { data: result };
  }),
);

// the messages of a group I am in (paginated)
chatRouter.get(
  "/group",
  auth(),
  validation(getGroupChatSchema),
  responseFormatter(async (req: Request) => {
    const result = await chatService.getGroupChat(
      req.validateData.query,
      req.user,
    );
    return { data: result };
  }),
);

export default chatRouter;
