"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommentService = void 0;
const node_crypto_1 = require("node:crypto");
const exceptions_1 = require("../../common/types/exceptions");
const token_service_1 = __importDefault(require("../../common/services/token.service"));
const cache_service_1 = __importDefault(require("../../common/services/cache.service"));
const s3_service_1 = __importDefault(require("../../common/services/s3.service"));
const friendRequest_repository_1 = __importDefault(require("../../DB/Repository/friendRequest.repository"));
const post_repository_1 = __importDefault(require("../../DB/Repository/post.repository"));
const user_repository_1 = __importDefault(require("../../DB/Repository/user.repository"));
const comment_repository_1 = __importDefault(require("../../DB/Repository/comment.repository"));
class CommentService {
    _userRepo;
    _postRepo;
    _commentRepo;
    _friendRequestRepo;
    _tokenService;
    _cacheService;
    _S3Service;
    constructor() {
        this._userRepo = user_repository_1.default;
        this._postRepo = post_repository_1.default;
        this._tokenService = token_service_1.default;
        this._cacheService = cache_service_1.default;
        this._commentRepo = comment_repository_1.default;
        this._S3Service = s3_service_1.default;
        this._friendRequestRepo = friendRequest_repository_1.default;
    }
    async createComment(postId, body, user, files) {
        const post = await this._postRepo.findOne({
            filter: {
                _id: postId,
                ...this._postRepo.getPrivacyFilter(user),
            },
        });
        if (!post) {
            throw new exceptions_1.NotFoundException("invalid post Id");
        }
        if (body.mentions) {
            const users = await this._userRepo.findDoc({
                filter: { _id: { $in: body.mentions } },
            });
            if (users?.length != body.mentions.length) {
                throw new exceptions_1.NotFoundException("Not all users exists");
            }
        }
        let folderId;
        let attachmentsKey = [];
        if (files.length) {
            folderId = (0, node_crypto_1.randomUUID)();
            attachmentsKey = await this._S3Service.uploadAssets({
                files,
                path: `Post/${post.folderId}/Comment/${folderId}`,
            });
        }
        return await this._commentRepo.create({
            docs: {
                postId,
                content: body.content,
                attachments: attachmentsKey,
                mentions: body.mentions,
                createdBy: user._id,
                folderId,
            },
        });
    }
    async getComments(postId, user) {
        const comments = await this._commentRepo.findAndCountAllDoc({
            filter: {
                postId: postId,
            },
            options: {
                populate: [
                    {
                        path: "postId",
                        match: {
                            ...this._postRepo.getPrivacyFilter(user),
                        },
                    },
                    {
                        path: "replies",
                    },
                ],
            },
        });
        if (!comments.docs?.length) {
            throw new exceptions_1.NotFoundException("No Comments Yet");
        }
        if (!comments.docs[0]?.postId) {
            throw new exceptions_1.NotFoundException("Don't have Access");
        }
        return comments;
    }
    async getComment(commentId, user) {
        // findOne body is collapsed in the video => filter on the comment _id
        // with the same populate as getComments
        const comment = await this._commentRepo.findOne({
            filter: {
                _id: commentId,
            },
            options: {
                populate: [
                    {
                        path: "postId",
                        match: {
                            ...this._postRepo.getPrivacyFilter(user),
                        },
                    },
                    {
                        path: "replies",
                    },
                ],
            },
        });
        if (!comment) {
            throw new exceptions_1.NotFoundException("No Comments Yet");
        }
        if (!comment?.postId) {
            throw new exceptions_1.NotFoundException("Don't have Access");
        }
        return comment;
    }
    async createReply(postId, commentId, body, user, files) {
        const post = await this._postRepo.findOne({
            filter: {
                _id: postId,
                ...this._postRepo.getPrivacyFilter(user),
            },
        });
        if (!post) {
            throw new exceptions_1.NotFoundException("invalid post Id");
        }
        const comment = await this._commentRepo.findById({
            id: commentId,
        });
        if (!comment) {
            throw new exceptions_1.NotFoundException("invalid comment Id");
        }
        if (body.mentions) {
            const users = await this._userRepo.findDoc({
                filter: { _id: { $in: body.mentions } },
            });
            if (users?.length != body.mentions.length) {
                throw new exceptions_1.NotFoundException("Not all users exists");
            }
        }
        let folderId;
        let attachmentsKey = [];
        if (files.length) {
            folderId = (0, node_crypto_1.randomUUID)();
            attachmentsKey = await this._S3Service.uploadAssets({
                files,
                path: `Post/${post.folderId}/Comment/${folderId}`,
            });
        }
        return await this._commentRepo.create({
            docs: {
                postId,
                commentId,
                content: body.content,
                attachments: attachmentsKey,
                mentions: body.mentions,
                createdBy: user._id,
                folderId,
            },
        });
    }
}
exports.CommentService = CommentService;
exports.default = new CommentService();
