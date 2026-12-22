"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const config_1 = require("../../config/config");
const exceptions_1 = require("../../common/types/exceptions");
const friendRequest_enum_1 = require("../../common/enums/friendRequest.enum");
const system_enum_1 = require("../../common/enums/system.enum");
const chat_repository_1 = __importDefault(require("../../DB/Repository/chat.repository"));
const chat_enum_1 = require("../../common/enums/chat.enum");
const user_repository_1 = __importDefault(require("../../DB/Repository/user.repository"));
const token_service_1 = __importDefault(require("../../common/services/token.service"));
const cache_service_1 = __importDefault(require("../../common/services/cache.service"));
const s3_service_1 = __importDefault(require("../../common/services/s3.service"));
const friendRequest_repository_1 = __importDefault(require("../../DB/Repository/friendRequest.repository"));
class UserService {
    _userRepo;
    _chatRepo;
    _friendRequestRepo;
    _tokenService;
    _cacheService;
    _S3Service;
    constructor() {
        this._userRepo = user_repository_1.default;
        this._chatRepo = chat_repository_1.default;
        this._tokenService = token_service_1.default;
        this._cacheService = cache_service_1.default;
        this._S3Service = s3_service_1.default;
        this._friendRequestRepo = friendRequest_repository_1.default;
    }
    async getProfile(user) {
        // friends as full users (the chat page needs their names), without passwords
        await user.populate([{ path: "friends", select: "-password" }]);
        // never send the password hash back to the client
        const { password, ...userData } = user.toJSON();
        // the groups I am in. findDoc, not findAndCountAllDoc: that one
        // paginates (5 by default), so a 6th group would never show
        const groups = await this._chatRepo.findDoc({
            filter: {
                type: chat_enum_1.ChatTypeEnum.GROUP,
                participants: { $elemMatch: { $eq: user._id } },
            },
            options: { sort: { createdAt: -1 } },
        });
        return { user: userData, groups: groups || [] };
    }
    async rotateToken(payload, user) {
        const iat = payload.iat;
        const tokenExpiryDate = iat + config_1.JWT_ACCESS_EXPIRES_IN;
        const currentDate = Date.now() / 1000;
        if (tokenExpiryDate > currentDate) {
            throw new exceptions_1.BadRequestException("Old Token Still Valid");
        }
        const tokens = this._tokenService.createLoginTokens({
            user,
            // the new refresh token only lives for what was left of the old one
            refreshExpiresIn: config_1.JWT_REFRESH_EXPIRES_IN - (Math.ceil(Date.now() / 1000) - iat),
        });
        await this._tokenService.revokeToken(payload);
        return tokens;
    }
    async logout(payload, user, action = system_enum_1.LogoutActionEnum.ONE) {
        switch (action) {
            case system_enum_1.LogoutActionEnum.ONE:
                await this._tokenService.revokeToken(payload);
                break;
            case system_enum_1.LogoutActionEnum.ALL: {
                user.changeCredentialTime = new Date();
                await user.save();
                const userTokenKeys = await this._cacheService.getAllKeys(this._cacheService.getBaseUserRevokeTokenKey(payload.sub));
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
    async uploadProfile(file, user) {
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
    async generatePreSignUploadProfile(body, user) {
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
    async uploadCover(files, user) {
        const paths = await this._S3Service.uploadAssets({
            path: `${user.id}/coverPic`,
            files,
        });
        user.coverPicsPath = paths;
        await user.save();
        return user.coverPicsPath;
    }
    async sendRequest(bodyData, user) {
        const { personId } = bodyData;
        if (personId == user.id) {
            throw new exceptions_1.BadRequestException("You can't send request to yourself");
        }
        const isReceiverExists = await this._userRepo.findById({ id: personId });
        if (!isReceiverExists) {
            throw new exceptions_1.NotFoundException("Invalid Receiver ID");
        }
        const isRequestExists = await this._friendRequestRepo.findOne({
            filter: {
                senderId: user.id,
                receiverId: personId,
                status: { $ne: friendRequest_enum_1.FriendRequestStatusEnum.REJECTED },
            },
        });
        if (isRequestExists) {
            throw new exceptions_1.NotFoundException("There's already exists requests");
        }
        await this._friendRequestRepo.create({
            docs: {
                receiverId: personId,
                senderId: user.id,
            },
        });
    }
    async acceptRequest(requestId, user) {
        const isRequestExists = await this._friendRequestRepo.findOne({
            filter: {
                _id: requestId,
                receiverId: user.id,
                status: friendRequest_enum_1.FriendRequestStatusEnum.PENDING,
            },
        });
        if (!isRequestExists) {
            throw new exceptions_1.NotFoundException("Request not exists");
        }
        isRequestExists.status = friendRequest_enum_1.FriendRequestStatusEnum.ACCEPTED;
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
exports.UserService = UserService;
exports.default = new UserService();
