"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserGateway = void 0;
const user_events_1 = __importDefault(require("./user.events"));
const cache_service_1 = __importDefault(require("../../../common/services/cache.service"));
class UserGateway {
    _userEvents;
    _cacheService;
    constructor() {
        this._userEvents = user_events_1.default;
        this._cacheService = cache_service_1.default;
    }
    registerEvents(io, socket) {
        socket.on("hello", (data) => {
            console.log({ data });
            const result = this._userEvents.sayHello();
            socket.emit("sayHello", result);
        });
        socket.on("sendMessage", async (data) => {
            // try/catch: an error thrown in an async listener would otherwise be
            // an unhandled rejection and crash the server
            try {
                const user = socket.data.user;
                const { chat, message } = await this._userEvents.sendMessage(data, user);
                const senderIds = await this._cacheService.getAllMembersFromSet({
                    key: this._cacheService.realtimeKey(user._id),
                });
                const receiverIds = await this._cacheService.getAllMembersFromSet({
                    key: this._cacheService.realtimeKey(data.sendTo),
                });
                // every open tab of the sender shows the saved message
                if (senderIds.length) {
                    io.to(senderIds).emit("successMessage", {
                        chatId: chat._id,
                        content: message.content,
                        sendTo: data.sendTo,
                        message,
                    });
                }
                // every open tab of the receiver gets it live
                if (receiverIds.length) {
                    io.to(receiverIds).emit("newMessage", {
                        chatId: chat._id,
                        content: message.content,
                        from: {
                            _id: user._id,
                            username: user.username,
                            profilePicPath: user.profilePicPath,
                        },
                        createdAt: message.createdAt,
                    });
                }
            }
            catch (error) {
                socket.emit("custom_error", error.message);
            }
        });
        socket.on("sendGroupMessage", async (data) => {
            try {
                const user = socket.data.user;
                const { chat, message } = await this._userEvents.sendGroupMessage(data, user);
                const groupId = String(chat._id);
                // every open tab of the sender shows the saved message
                const senderIds = await this._cacheService.getAllMembersFromSet({
                    key: this._cacheService.realtimeKey(user._id),
                });
                if (senderIds.length) {
                    io.to(senderIds).emit("successMessage", {
                        chatId: chat._id,
                        groupId,
                        content: message.content,
                        message,
                    });
                }
                // everyone in the group room, except the sender's own tabs
                // (they already got successMessage)
                io.to(groupId)
                    .except(senderIds)
                    .emit("newMessage", {
                    chatId: chat._id,
                    groupId,
                    content: message.content,
                    from: {
                        _id: user._id,
                        username: user.username,
                        profilePicPath: user.profilePicPath,
                    },
                    createdAt: message.createdAt,
                });
            }
            catch (error) {
                socket.emit("custom_error", error.message);
            }
        });
        // join the room of a group (the room name is the group id)
        socket.on("join_room", async (data) => {
            try {
                // only members may join: the room receives every group message
                await this._userEvents.joinRoom(data, socket.data.user);
                await socket.join(data.roomId);
            }
            catch (error) {
                socket.emit("custom_error", error.message);
            }
        });
    }
}
exports.UserGateway = UserGateway;
exports.default = new UserGateway();
