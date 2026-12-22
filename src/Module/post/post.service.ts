import {
  BadRequestException,
  NotFoundException,
} from "../../common/types/exceptions";
import { MulterFileType } from "../../common/types/multer.type";
import { HUser } from "../../DB/Model/user.model";
import { CreatePostDTO, timeLineDTO, UpdatePostDTO } from "./post.dto";
import userRepository, {
  UserRepository,
} from "../../DB/Repository/user.repository";
import tokenService, {
  TokenService,
} from "../../common/services/token.service";
import cacheService, {
  CacheService,
} from "../../common/services/cache.service";
import s3Service, { S3Service } from "../../common/services/s3.service";
import friendRequestRepository, {
  FriendRequestRepository,
} from "../../DB/Repository/friendRequest.repository";
import postRepository, {
  PostRepository,
} from "../../DB/Repository/post.repository";
import { randomUUID } from "node:crypto";
import { Types } from "mongoose";
import { PrivacyEnum, ReactionEnum } from "../../common/enums/post.enum";
import { IPost } from "../../common/interface/post.interface";
import type { QueryFilter, UpdateQuery } from "mongoose";
import { Id } from "../../common/types/system.type";

export class PostService {
  private _userRepo: UserRepository;
  private _postRepo: PostRepository;
  private _friendRequestRepo: FriendRequestRepository;
  private _tokenService: TokenService;
  private _cacheService: CacheService;
  private _S3Service: S3Service;

  constructor() {
    this._userRepo = userRepository;
    this._postRepo = postRepository;
    this._tokenService = tokenService;
    this._cacheService = cacheService;
    this._S3Service = s3Service;
    this._friendRequestRepo = friendRequestRepository;
  }

  async getPostById(postId: string) {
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

  async createPost(
    body: CreatePostDTO["body"],
    user: HUser,
    files: MulterFileType[],
  ) {
    if (body.mentions) {
      const users = await this._userRepo.findDoc({
        filter: { _id: { $in: body.mentions } },
      });

      if (users?.length != body.mentions.length) {
        throw new NotFoundException("Not all users exists");
      }
    }

    let folderId;

    // video declares `const attachmentsKey = []` and never fills it =>
    // keep the upload result so the keys are saved on the post
    let attachmentsKey: string[] = [];

    if (files.length) {
      folderId = randomUUID();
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

  async updatePost(
    postId: string,
    body: UpdatePostDTO["body"],
    user: HUser,
    files: MulterFileType[],
  ) {
    const post = await this._postRepo.findOne({
      filter: {
        _id: postId,
        createdBy: user._id,
      },
    });

    if (!post) {
      throw new NotFoundException("Post doesn't exists");
    }

    const actualRemovedAttachments = body.removedAttachments?.filter(
      (attachment) => {
        return post.attachments.includes(attachment);
      },
    );

    if (
      !post.content &&
      !body.content &&
      !files.length &&
      actualRemovedAttachments?.length == post.attachments.length
    ) {
      throw new BadRequestException("Post Can't be empty");
    }

    if (body.mentions) {
      const users = await this._userRepo.findDoc({
        filter: { _id: { $in: body.mentions } },
      });

      if (users?.length != body.mentions.length) {
        throw new NotFoundException("Not all users exists");
      }
    }

    let folderId;
    let attachmentsKey: string[] = [];

    if (files.length) {
      folderId = randomUUID();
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
                    body.removedMentions?.map((mention) =>
                      Types.ObjectId.createFromHexString(mention),
                    ) || [],
                  ],
                },
                body.mentions?.map((mention) =>
                  Types.ObjectId.createFromHexString(mention),
                ) || [],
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

  getPrivacyFilter(user: HUser) {
    return {
      $or: [
        {
          privacy: PrivacyEnum.PUBLIC,
        },
        {
          createdBy: user._id,
        },
        {
          createdBy: { $in: user.friends as Id[] },
          privacy: PrivacyEnum.FRIENDS,
        },
      ],
    };
  }

  //  public (anyone) - private (created User) - friends (user can see other friends post )
  async getTimeline(queryData: timeLineDTO["query"], user: HUser) {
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

  async react(postId: string, react: ReactionEnum, user: HUser) {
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
      throw new NotFoundException("No post found");
    }
    return post;
  }

  // old version (before the pipeline) - kept commented like the video
  // async react(postId: string, react: ReactionEnum, user: HUser) {
  //   const post = await this._postRepo.findOne({
  //     filter: { _id: postId, ...this.getPrivacyFilter(user) },
  //   });
  //   if (!post) {
  //     throw new NotFoundException("No post found");
  //   }
  //   const previousReaction = post.reactions.find((reaction) => {
  //     return reaction.createdBy.toString() == user._id.toString();
  //   });
  //   let extraFilter: QueryFilter<IPost> = {};
  //   let updateQuery: UpdateQuery<IPost> = {};
  //   if (!previousReaction) {
  //     updateQuery = {
  //       $addToSet: { reactions: { reaction: react, createdBy: user._id } },
  //     };
  //   } else {
  //     if (previousReaction.reaction == react) {
  //       updateQuery = { $pull: { reactions: { createdBy: user._id } } };
  //     } else {
  //       extraFilter = { "reactions.createdBy": user._id };
  //       updateQuery = { "reactions.$.reaction": react };
  //     }
  //   }
  //   return await this._postRepo.findOneAndUpdateOneDoc({
  //     filter: { _id: postId, ...extraFilter },
  //     update: updateQuery,
  //     options: { returnDocument: "after" },
  //   });
  // }
}

export default new PostService();
