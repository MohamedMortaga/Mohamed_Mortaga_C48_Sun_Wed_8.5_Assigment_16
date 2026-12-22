import { randomUUID } from "node:crypto";
import { NotFoundException } from "../../common/types/exceptions";
import { MulterFileType } from "../../common/types/multer.type";
import { HUser } from "../../DB/Model/user.model";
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
import userRepository, {
  UserRepository,
} from "../../DB/Repository/user.repository";
import { createCommentDTO } from "./comment.dto";
import commentRepository, {
  CommentRepository,
} from "../../DB/Repository/comment.repository";

export class CommentService {
  private _userRepo: UserRepository;
  private _postRepo: PostRepository;
  private _commentRepo: CommentRepository;
  private _friendRequestRepo: FriendRequestRepository;
  private _tokenService: TokenService;
  private _cacheService: CacheService;
  private _S3Service: S3Service;

  constructor() {
    this._userRepo = userRepository;
    this._postRepo = postRepository;
    this._tokenService = tokenService;
    this._cacheService = cacheService;
    this._commentRepo = commentRepository;
    this._S3Service = s3Service;
    this._friendRequestRepo = friendRequestRepository;
  }

  async createComment(
    postId: string,
    body: createCommentDTO["body"],
    user: HUser,
    files: MulterFileType[],
  ) {
    const post = await this._postRepo.findOne({
      filter: {
        _id: postId,
        ...this._postRepo.getPrivacyFilter(user),
      },
    });

    if (!post) {
      throw new NotFoundException("invalid post Id");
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

  async getComments(postId: string, user: HUser) {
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
      throw new NotFoundException("No Comments Yet");
    }
    if (!comments.docs[0]?.postId) {
      throw new NotFoundException("Don't have Access");
    }

    return comments;
  }
  async getComment(commentId: string, user: HUser) {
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
      throw new NotFoundException("No Comments Yet");
    }
    if (!comment?.postId) {
      throw new NotFoundException("Don't have Access");
    }

    return comment;
  }

  async createReply(
    postId: string,
    commentId: string,
    body: createCommentDTO["body"],
    user: HUser,
    files: MulterFileType[],
  ) {
    const post = await this._postRepo.findOne({
      filter: {
        _id: postId,
        ...this._postRepo.getPrivacyFilter(user),
      },
    });

    if (!post) {
      throw new NotFoundException("invalid post Id");
    }
    const comment = await this._commentRepo.findById({
      id: commentId,
    });

    if (!comment) {
      throw new NotFoundException("invalid comment Id");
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

export default new CommentService();
