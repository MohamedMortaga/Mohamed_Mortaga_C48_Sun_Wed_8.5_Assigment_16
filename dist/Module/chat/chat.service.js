"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatService = void 0;
const mongoose_1 = require("mongoose");
const chat_repository_1 = __importDefault(require("../../DB/Repository/chat.repository"));
const message_repository_1 = __importDefault(require("../../DB/Repository/message.repository"));
const user_repository_1 = __importDefault(require("../../DB/Repository/user.repository"));
const chat_enum_1 = require("../../common/enums/chat.enum");
const exceptions_1 = require("../../common/types/exceptions");
class ChatService {
    _chatRepo;
    _messageRepo;
    _userRepo;
    constructor() {
        this._chatRepo = chat_repository_1.default;
        this._messageRepo = message_repository_1.default;
        this._userRepo = user_repository_1.default;
    }
    // you can only chat with your friends
    _checkFriend(user, otherUserId) {
        if (!mongoose_1.Types.ObjectId.isValid(otherUserId)) {
            throw new exceptions_1.BadRequestException("Invalid user id");
        }
        if (user._id.equals(otherUserId)) {
            throw new exceptions_1.BadRequestException("You can't chat with yourself");
        }
        const isFriend = (user.friends || []).some((friendId) => new mongoose_1.Types.ObjectId(friendId._id ?? friendId).equals(otherUserId));
        if (!isFriend) {
            throw new exceptions_1.ForbiddenException("You can only chat with your friends");
        }
    }
    // the one private chat between 2 users
    _findPrivateChat(userId, otherUserId) {
        return this._chatRepo.findOne({
            filter: {
                type: chat_enum_1.ChatTypeEnum.PRIVATE,
                participants: {
                    $all: [userId, new mongoose_1.Types.ObjectId(otherUserId)],
                    $size: 2,
                },
            },
        });
    }
    // content and sendTo are already validated (sendMessageSchema)
    async sendMessage({ content, sendTo }, user) {
        this._checkFriend(user, sendTo);
        const receiver = await this._userRepo.findById({ id: sendTo });
        if (!receiver) {
            throw new exceptions_1.NotFoundException("Receiver Not found");
        }
        let chat = await this._findPrivateChat(user._id, sendTo);
        if (!chat) {
            chat = await this._chatRepo.createOne({
                doc: {
                    type: chat_enum_1.ChatTypeEnum.PRIVATE,
                    participants: [user._id, new mongoose_1.Types.ObjectId(sendTo)],
                    createdBy: user._id,
                },
            });
        }
        const message = await this._messageRepo.createOne({
            doc: { chatId: chat._id, content, createdBy: user._id },
        });
        return { chat, message };
    }
    // GET /chat?friendId=...&page=1&limit=20 => one page of the conversation.
    // page 1 is the newest messages; each page is returned oldest first
    async getChatPrivate(queryData, user) {
        this._checkFriend(user, queryData.friendId);
        const chat = await this._findPrivateChat(user._id, queryData.friendId);
        if (!chat) {
            throw new exceptions_1.NotFoundException("chat not found");
        }
        const page = queryData.page || 1;
        const limit = queryData.limit || 20;
        const { docs, count } = await this._messageRepo.findAndCountAllDoc({
            // "chatId" (video has "_id: chat._id", which matches no message)
            filter: { chatId: chat._id },
            pagination: { limit, page },
            options: {
                sort: { createdAt: -1 },
                // firstName + lastName: "username" is built from them
                populate: [
                    { path: "createdBy", select: "firstName lastName profilePicPath" },
                ],
            },
        });
        return {
            chat,
            docs: docs.reverse(),
            count,
            page,
            pages: Math.ceil(count / limit),
        };
    }
    // POST /chat/create-group => a group with the creator + some of their friends
    async createGroup(data, user) {
        // no duplicates, and the creator is added below anyway
        const participantIds = [...new Set(data.participants)].filter((id) => !user._id.equals(id));
        if (!participantIds.length) {
            throw new exceptions_1.BadRequestException("Add at least one friend to the group");
        }
        // every participant must exist and be a friend of the creator.
        // findDoc, not findAndCountAllDoc: that paginates (5 by default),
        // so a group of more than 5 friends would be rejected
        const participants = await this._userRepo.findDoc({
            filter: {
                _id: { $in: participantIds },
                friends: { $elemMatch: { $eq: user._id } },
            },
            projection: { _id: 1 },
        });
        if ((participants?.length || 0) !== participantIds.length) {
            throw new exceptions_1.NotFoundException("Invalid participants");
        }
        const group = await this._chatRepo.createOne({
            doc: {
                participants: [
                    user._id,
                    ...participantIds.map((id) => new mongoose_1.Types.ObjectId(id)),
                ],
                createdBy: user._id,
                groupName: data.groupName,
                type: chat_enum_1.ChatTypeEnum.GROUP,
            },
        });
        return group;
    }
    // the group, only if the user is one of its members
    async getGroupOfMember(groupId, user) {
        const chat = await this._chatRepo.findOne({
            filter: {
                _id: new mongoose_1.Types.ObjectId(groupId),
                type: chat_enum_1.ChatTypeEnum.GROUP,
                participants: { $elemMatch: { $eq: user._id } },
            },
        });
        if (!chat) {
            throw new exceptions_1.NotFoundException("Group not found");
        }
        return chat;
    }
    // socket "sendGroupMessage": only a member of the group can write in it
    async sendGroupMessage({ content, groupId }, user) {
        const chat = await this.getGroupOfMember(groupId, user);
        const message = await this._messageRepo.createOne({
            doc: { chatId: chat._id, content, createdBy: user._id },
        });
        return { chat, message };
    }
    // GET /chat/group?groupId=...&page=1&limit=20 => one page of a group chat.
    // page 1 is the newest messages; each page is returned oldest first
    async getGroupChat(queryData, user) {
        // only members can read the group
        const group = await this.getGroupOfMember(queryData.groupId, user);
        const page = queryData.page || 1;
        const limit = queryData.limit || 20;
        const { docs, count } = await this._messageRepo.findAndCountAllDoc({
            filter: { chatId: group._id },
            pagination: { limit, page },
            options: {
                sort: { createdAt: -1 },
                populate: [
                    { path: "createdBy", select: "firstName lastName profilePicPath" },
                ],
            },
        });
        return {
            chat: group,
            docs: docs.reverse(),
            count,
            page,
            pages: Math.ceil(count / limit),
        };
    }
}
exports.ChatService = ChatService;
exports.default = new ChatService();
