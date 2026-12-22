"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostRepository = void 0;
const post_model_1 = __importDefault(require("../Model/post.model"));
const base_repository_1 = require("./base.repository");
const post_enum_1 = require("../../common/enums/post.enum");
class PostRepository extends base_repository_1.DbRepository {
    constructor() {
        super(post_model_1.default);
    }
    getPrivacyFilter(user) {
        return {
            $or: [
                {
                    privacy: post_enum_1.PrivacyEnum.PUBLIC,
                },
                {
                    createdBy: user._id,
                },
                {
                    createdBy: { $in: user.friends },
                    privacy: post_enum_1.PrivacyEnum.FRIENDS,
                },
            ],
        };
    }
}
exports.PostRepository = PostRepository;
exports.default = new PostRepository();
