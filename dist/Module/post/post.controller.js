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
const post_service_1 = __importDefault(require("./post.service"));
const post_validation_1 = require("./post.validation");
const postRouter = (0, express_1.Router)({ caseSensitive: true, strict: true });
postRouter.post("/create-post", (0, authentication_middleware_1.default)(), (0, multer_middleware_1.handleFileMiddleware)({
    multerMiddleware: (0, multer_config_1.default)({
        acceptedFileTypes: [...multer_enum_1.FileTypesEnum.image, ...multer_enum_1.FileTypesEnum.pdf],
        fileSize: 5,
    }).array("attachments", 5),
    folderName: "Post",
    acceptedFileTypes: [...multer_enum_1.FileTypesEnum.image, ...multer_enum_1.FileTypesEnum.pdf],
}), (0, validation_middleware_1.default)(post_validation_1.createPostSchema), (0, response_middleware_1.default)(async (req) => {
    const result = await post_service_1.default.createPost(req.body, req.user, req.files);
    return { data: result };
}));
postRouter.patch("/:postId", (0, authentication_middleware_1.default)(), (0, multer_middleware_1.handleFileMiddleware)({
    multerMiddleware: (0, multer_config_1.default)({
        acceptedFileTypes: [...multer_enum_1.FileTypesEnum.image, ...multer_enum_1.FileTypesEnum.pdf],
        fileSize: 5,
    }).array("attachments", 5),
    folderName: "Post",
    acceptedFileTypes: [...multer_enum_1.FileTypesEnum.image, ...multer_enum_1.FileTypesEnum.pdf],
}), (0, validation_middleware_1.default)(post_validation_1.updatePostSchema), (0, response_middleware_1.default)(async (req) => {
    const result = await post_service_1.default.updatePost(req.params.postId, 
    // validated body (privacy => number, allowShare => boolean):
    // the pipeline update in updatePost doesn't cast, so req.body ("2") would be saved as a string
    req.validateData.body, req.user, req.files);
    return { data: result };
}));
postRouter.get("/timeline", (0, authentication_middleware_1.default)(), (0, validation_middleware_1.default)(post_validation_1.timeLineSchema), (0, response_middleware_1.default)(async (req) => {
    const result = await post_service_1.default.getTimeline(req.query, req.user);
    return { data: result };
}));
postRouter.get("/react/:postId", (0, authentication_middleware_1.default)(), (0, validation_middleware_1.default)(post_validation_1.reactSchema), (0, response_middleware_1.default)(async (req) => {
    const result = await post_service_1.default.react(req.params.postId, req.body.react, req.user);
    return { data: result };
}));
exports.default = postRouter;
