"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostResolver = void 0;
const post_service_1 = __importDefault(require("../post.service"));
class PostResolver {
    _postService;
    constructor() {
        this._postService = post_service_1.default;
    }
    getPost = async (parent, args, context) => {
        return await this._postService.getPostById(args.postId);
    };
}
exports.PostResolver = PostResolver;
exports.default = new PostResolver();
