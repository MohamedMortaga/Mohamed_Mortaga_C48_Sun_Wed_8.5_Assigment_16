"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostService = void 0;
const exceptions_1 = require("../../common/types/exceptions");
const user_repository_1 = __importDefault(require("../../DB/Repository/user.repository"));
const token_service_1 = __importDefault(require("../../common/services/token.service"));
const cache_service_1 = __importDefault(require("../../common/services/cache.service"));
const s3_service_1 = __importDefault(require("../../common/services/s3.service"));
const friendRequest_repository_1 = __importDefault(require("../../DB/Repository/friendRequest.repository"));
const post_repository_1 = __importDefault(require("../../DB/Repository/post.repository"));
const node_crypto_1 = require("node:crypto");
const mongoose_1 = require("mongoose");
const post_enum_1 = require("../../common/enums/post.enum");
class PostService {
    _userRepo;
    _postRepo;
    _friendRequestRepo;
    _tokenService;
    _cacheService;
    _S3Service;
    constructor() {
        this._userRepo = user_repository_1.default;
        this._postRepo = post_repository_1.default;
        this._tokenService = token_service_1.default;
        this._cacheService = cache_service_1.default;
        this._S3Service = s3_service_1.default;
        this._friendRequestRepo = friendRequest_repository_1.default;
    }
    async getPostById(postId) {
        return await this._postRepo.findById({
            id: postId,
            options: {
                populate: [
                    { path: "createdBy" },
                    { path: "mentions" },
                    { path: "sharedBy" },
                ],
            },
        });
    }
    async createPost(body, user, files) {
        if (body.mentions) {
            const users = await this._userRepo.findDoc({
                filter: { _id: { $in: body.mentions } },
            });
            if (users?.length != body.mentions.length) {
                throw new exceptions_1.NotFoundException("Not all users exists");
            }
        }
        let folderId;
        // video declares `const attachmentsKey = []` and never fills it =>
        // keep the upload result so the keys are saved on the post
        let attachmentsKey = [];
        if (files.length) {
            folderId = (0, node_crypto_1.randomUUID)();
            attachmentsKey = await this._S3Service.uploadAssets({
                files,
                path: `Post/${folderId}`,
            });
        }
        return await this._postRepo.create({
            docs: {
                content: body.content,
                attachments: attachmentsKey,
                folderId,
                mentions: body.mentions,
                allowShare: body.allowShare,
                privacy: body.privacy,
                createdBy: user._id,
            },
        });
    }
    async updatePost(postId, body, user, files) {
        const post = await this._postRepo.findOne({
            filter: {
                _id: postId,
                createdBy: user._id,
            },
        });
        if (!post) {
            throw new exceptions_1.NotFoundException("Post doesn't exists");
        }
        const actualRemovedAttachments = body.removedAttachments?.filter((attachment) => {
            return post.attachments.includes(attachment);
        });
        if (!post.content &&
            !body.content &&
            !files.length &&
            actualRemovedAttachments?.length == post.attachments.length) {
            throw new exceptions_1.BadRequestException("Post Can't be empty");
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
                path: `Post/${folderId}`,
            });
        }
        if (actualRemovedAttachments?.length) {
            await this._S3Service.deleteAssets({ Keys: actualRemovedAttachments });
        }
        /*
        upload new attachments
        remove old attachments
    
        finalAttachments   = ( DBAttachment - removedAttachment) +  uploadAttachment
        */
        return await this._postRepo.findOneAndUpdateOneDoc({
            filter: {
                _id: postId,
            },
            update: [
                {
                    $set: {
                        content: body.content ?? post.content,
                        allowShare: body.allowShare ?? post.allowShare,
                        privacy: body.privacy ?? post.privacy,
                        // (old attachments - removed) + new uploaded keys
                        attachments: {
                            $setUnion: [
                                {
                                    $setDifference: [
                                        "$attachments",
                                        body.removedAttachments || [],
                                    ],
                                },
                                attachmentsKey,
                            ],
                        },
                        mentions: {
                            $setUnion: [
                                {
                                    $setDifference: [
                                        "$mentions",
                                        body.removedMentions?.map((mention) => mongoose_1.Types.ObjectId.createFromHexString(mention)) || [],
                                    ],
                                },
                                body.mentions?.map((mention) => mongoose_1.Types.ObjectId.createFromHexString(mention)) || [],
                            ],
                        },
                    },
                },
            ],
            options: {
                updatePipeline: true,
                returnDocument: "after",
            },
        });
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
    //  public (anyone) - private (created User) - friends (user can see other friends post )
    async getTimeline(queryData, user) {
        const { page, limit } = queryData;
        const posts = await this._postRepo.findAndCountAllDoc({
            filter: this.getPrivacyFilter(user),
            pagination: {
                limit,
                page,
            },
        });
        return posts;
    }
    async react(postId, react, user) {
        /*
    
        post exists => check privacy
    
        if Not exists => exception
    
        user react before or not
         if( user didn't react ){
          push new reaction
         }else {
    
          if(existing reaction  === body reaction){
          pull reaction
          }else{
    
            change reaction
    
            }
    
    
    
         }
    
        */
        const post = await this._postRepo.findOneAndUpdateOneDoc({
            filter: {
                _id: postId,
                ...this.getPrivacyFilter(user),
            },
            update: [
                {
                    $set: {
                        reactions: {
                            $let: {
                                vars: {
                                    userReaction: {
                                        $filter: {
                                            input: "$reactions",
                                            as: "item",
                                            cond: { $eq: ["$$item.createdBy", user._id] },
                                        },
                                    }, // [{}] || []
                                },
                                in: {
                                    $cond: [
                                        // user reacted before ?
                                        {
                                            $gt: [{ $size: "$$userReaction" }, 0],
                                        },
                                        {
                                            $cond: [
                                                // same reaction => remove it
                                                { $eq: [{ $first: "$$userReaction.reaction" }, react] },
                                                {
                                                    $filter: {
                                                        input: "$reactions",
                                                        as: "item",
                                                        cond: { $ne: ["$$item.createdBy", user._id] },
                                                    },
                                                },
                                                // different reaction => change it
                                                {
                                                    $map: {
                                                        input: "$reactions",
                                                        as: "item",
                                                        in: {
                                                            $cond: [
                                                                {
                                                                    $eq: ["$$item.createdBy", user._id],
                                                                },
                                                                {
                                                                    $mergeObjects: [
                                                                        "$$item",
                                                                        {
                                                                            updatedAt: "$$NOW",
                                                                            reaction: react,
                                                                        },
                                                                    ],
                                                                },
                                                                "$$item",
                                                            ],
                                                        },
                                                    },
                                                },
                                            ],
                                        },
                                        // first reaction => push it
                                        {
                                            $concatArrays: [
                                                "$reactions",
                                                [
                                                    {
                                                        reaction: react,
                                                        createdBy: user._id,
                                                        createdAt: "$$NOW",
                                                        updatedAt: "$$NOW",
                                                    },
                                                ],
                                            ],
                                        },
                                    ],
                                },
                            },
                        },
                    },
                },
            ],
            options: {
                returnDocument: "after",
                updatePipeline: true,
            },
        });
        if (!post) {
            throw new exceptions_1.NotFoundException("No post found");
        }
        return post;
    }
}
exports.PostService = PostService;
exports.default = new PostService();
