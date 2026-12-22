import { MulterFileType } from "../../common/types/multer.type";
import type { JwtPayload } from "jsonwebtoken";
import {
  JWT_ACCESS_EXPIRES_IN,
  JWT_REFRESH_EXPIRES_IN,
} from "../../config/config";
import {
  BadRequestException,
  NotFoundException,
} from "../../common/types/exceptions";
import { FriendRequestStatusEnum } from "../../common/enums/friendRequest.enum";
import { LogoutActionEnum } from "../../common/enums/system.enum";
import { HUser } from "../../DB/Model/user.model";
import chatRepository, {
  ChatRepository,
} from "../../DB/Repository/chat.repository";
import { ChatTypeEnum } from "../../common/enums/chat.enum";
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
import { SendFriendRequestDTO, UploadAssistPreSignDTO } from "./user.dto";
import friendRequestRepository, {
  FriendRequestRepository,
} from "../../DB/Repository/friendRequest.repository";

export class UserService {
  private _userRepo: UserRepository;
  private _chatRepo: ChatRepository;
  private _friendRequestRepo: FriendRequestRepository;
  private _tokenService: TokenService;
  private _cacheService: CacheService;
  private _S3Service: S3Service;

  constructor() {
    this._userRepo = userRepository;
    this._chatRepo = chatRepository;
    this._tokenService = tokenService;
    this._cacheService = cacheService;
    this._S3Service = s3Service;
    this._friendRequestRepo = friendRequestRepository;
  }

  async getProfile(user: HUser) {
    // friends as full users (the chat page needs their names), without passwords
    await user.populate([{ path: "friends", select: "-password" }]);

    // never send the password hash back to the client
    const { password, ...userData } = user.toJSON();

    // the groups I am in. findDoc, not findAndCountAllDoc: that one
    // paginates (5 by default), so a 6th group would never show
    const groups = await this._chatRepo.findDoc({
      filter: {
        type: ChatTypeEnum.GROUP,
        participants: { $elemMatch: { $eq: user._id } },
      },
      options: { sort: { createdAt: -1 } },
    });

    return { user: userData, groups: groups || [] };
  }

  async rotateToken(
    payload: JwtPayload,
    user: HUser,
  ): Promise<{ access_token: string; refresh_token: string }> {
    const iat = payload.iat as number;
    const tokenExpiryDate = iat + JWT_ACCESS_EXPIRES_IN;
    const currentDate = Date.now() / 1000;

    if (tokenExpiryDate > currentDate) {
      throw new BadRequestException("Old Token Still Valid");
    }

    const tokens = this._tokenService.createLoginTokens({
      user,
      // the new refresh token only lives for what was left of the old one
      refreshExpiresIn:
        JWT_REFRESH_EXPIRES_IN - (Math.ceil(Date.now() / 1000) - iat),
    });

    await this._tokenService.revokeToken(payload);

    return tokens;
  }

  async logout(
    payload: JwtPayload,
    user: HUser,
    action: LogoutActionEnum = LogoutActionEnum.ONE,
  ): Promise<void> {
    switch (action) {
      case LogoutActionEnum.ONE:
        await this._tokenService.revokeToken(payload);
        break;

      case LogoutActionEnum.ALL: {
        user.changeCredentialTime = new Date();
        await user.save();

        const userTokenKeys = await this._cacheService.getAllKeys(
          this._cacheService.getBaseUserRevokeTokenKey(payload.sub as string),
        );
        // Redis DEL with an empty list fails, so only delete when there are keys
        if (userTokenKeys.length) {
          await this._cacheService.delKey(userTokenKeys);
        }
        break;
      }

      default:
        break;
    }
  }

  async uploadProfile(file: MulterFileType, user: HUser) {
    const path = await this._S3Service.uploadLargeAsset({
      path: `${user.id}/profilePic`,
      file,
    });

    // delete the old profile pic from S3 after the new one is uploaded
    if (user.profilePicPath?.length) {
      await this._S3Service.deleteAsset({ Key: user.profilePicPath });
    }

    user.profilePicPath = path;
    await user.save();

    return user.profilePicPath;
  }

  async generatePreSignUploadProfile(
    body: UploadAssistPreSignDTO["body"],
    user: HUser,
  ) {
    const { ContentType, originalName } = body;
    const url = await this._S3Service.preSignUploadAsset({
      path: `${user.id}/profilePic`,
      ContentType,
      originalName,
    });

    return url;

    // if (user.profilePicPath?.length) {
    //   await this._S3Service.deleteAsset({ Key: user.profilePicPath });
    // }

    // user.profilePicPath = path;

    // await user.save();
  }

  async uploadCover(files: MulterFileType[], user: HUser) {
    const paths = await this._S3Service.uploadAssets({
      path: `${user.id}/coverPic`,
      files,
    });

    user.coverPicsPath = paths;
    await user.save();

    return user.coverPicsPath;
  }

  async sendRequest(bodyData: SendFriendRequestDTO["body"], user: HUser) {
    const { personId } = bodyData;

    if (personId == user.id) {
      throw new BadRequestException("You can't send request to yourself");
    }

    const isReceiverExists = await this._userRepo.findById({ id: personId });
    if (!isReceiverExists) {
      throw new NotFoundException("Invalid Receiver ID");
    }

    const isRequestExists = await this._friendRequestRepo.findOne({
      filter: {
        senderId: user.id,
        receiverId: personId,
        status: { $ne: FriendRequestStatusEnum.REJECTED },
      },
    });

    if (isRequestExists) {
      throw new NotFoundException("There's already exists requests");
    }

    await this._friendRequestRepo.create({
      docs: {
        receiverId: personId,
        senderId: user.id,
      },
    });
  }

  async acceptRequest(requestId: string, user: HUser) {
    const isRequestExists = await this._friendRequestRepo.findOne({
      filter: {
        _id: requestId,
        receiverId: user.id,
        status: FriendRequestStatusEnum.PENDING,
      },
    });

    if (!isRequestExists) {
      throw new NotFoundException("Request not exists");
    }

    isRequestExists.status = FriendRequestStatusEnum.ACCEPTED;
    await isRequestExists.save();

    user.friends.push(isRequestExists.senderId);
    await user.save();

    await this._userRepo.updateOne({
      filter: { _id: isRequestExists.senderId },
      update: {
        $addToSet: { friends: user._id },
      },
    });
  }
}

export default new UserService();
