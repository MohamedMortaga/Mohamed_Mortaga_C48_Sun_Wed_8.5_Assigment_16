"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authentication_middleware_1 = __importDefault(require("../../Middleware/authentication.middleware"));
const response_middleware_1 = __importDefault(require("../../Middleware/response.middleware"));
const validation_middleware_1 = __importDefault(require("../../Middleware/validation.middleware"));
const chat_service_1 = __importDefault(require("./chat.service"));
const chat_validation_1 = require("./chat.validation");
const chatRouter = (0, express_1.Router)();
// the conversation between the logged-in user and one friend (paginated)
chatRouter.get("/", (0, authentication_middleware_1.default)(), (0, validation_middleware_1.default)(chat_validation_1.getChatSchema), (0, response_middleware_1.default)(async (req) => {
    const result = await chat_service_1.default.getChatPrivate(req.validateData.query, req.user);
    return { data: result };
}));
// create a group chat with some of my friends
chatRouter.post("/create-group", (0, authentication_middleware_1.default)(), (0, validation_middleware_1.default)(chat_validation_1.createGroupSchema), (0, response_middleware_1.default)(async (req) => {
    const result = await chat_service_1.default.createGroup(req.validateData.body, req.user);
    return { data: result };
}));
// the messages of a group I am in (paginated)
chatRouter.get("/group", (0, authentication_middleware_1.default)(), (0, validation_middleware_1.default)(chat_validation_1.getGroupChatSchema), (0, response_middleware_1.default)(async (req) => {
    const result = await chat_service_1.default.getGroupChat(req.validateData.query, req.user);
    return { data: result };
}));
exports.default = chatRouter;
