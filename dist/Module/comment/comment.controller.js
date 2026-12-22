"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authentication_middleware_1 = __importDefault(require("../../Middleware/authentication.middleware"));
const response_middleware_1 = __importDefault(require("../../Middleware/response.middleware"));
const validation_middleware_1 = __importDefault(require("../../Middleware/validation.middleware"));
const multer_middleware_1 = require("../../Middleware/multer.middleware");
const multer_config_1 = __importDefault(require("../../common/multer/multer.config"));
const multer_enum_1 = require("../../common/enums/multer.enum");
const comment_service_1 = __importDefault(require("./comment.service"));
const comment_validation_1 = require("./comment.validation");
const commentRouter = (0, express_1.Router)();
commentRouter.post("/create-comment/:postId", (0, authentication_middleware_1.default)(), (0, multer_middleware_1.handleFileMiddleware)({
    multerMiddleware: (0, multer_config_1.default)({
        acceptedFileTypes: [...multer_enum_1.FileTypesEnum.image, ...multer_enum_1.FileTypesEnum.pdf],
        fileSize: 5,
    }).array("attachments", 5),
    folderName: "Comment",
    acceptedFileTypes: [...multer_enum_1.FileTypesEnum.image, ...multer_enum_1.FileTypesEnum.pdf],
}), (0, validation_middleware_1.default)(comment_validation_1.createCommentSchema), (0, response_middleware_1.default)(async (req) => {
    const result = await comment_service_1.default.createComment(
    // postId from the route param (createComment's first argument)
    req.params.postId, req.body, req.user, req.files);
    return { data: result };
}));
commentRouter.post("/create-reply/:postId/:commentId", (0, authentication_middleware_1.default)(), (0, multer_middleware_1.handleFileMiddleware)({
    multerMiddleware: (0, multer_config_1.default)({
        acceptedFileTypes: [...multer_enum_1.FileTypesEnum.image, ...multer_enum_1.FileTypesEnum.pdf],
        fileSize: 5,
    }).array("attachments", 5),
    folderName: "Comment",
    acceptedFileTypes: [...multer_enum_1.FileTypesEnum.image, ...multer_enum_1.FileTypesEnum.pdf],
}), (0, validation_middleware_1.default)(comment_validation_1.createReplyCommentSchema), (0, response_middleware_1.default)(async (req) => {
    const result = await comment_service_1.default.createReply(req.params.postId, req.params.commentId, req.body, req.user, req.files);
    return { data: result };
}));
commentRouter.get("/:postId", (0, authentication_middleware_1.default)(), 
// validation(createCommentSchema),
(0, response_middleware_1.default)(async (req) => {
    const result = await comment_service_1.default.getComments(req.params.postId, req.user);
    return { data: result };
}));
exports.default = commentRouter;
