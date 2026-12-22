import { Server, Socket } from "socket.io";
import userEvents, { UserEvents } from "./user.events";
import cacheService, {
  CacheService,
} from "../../../common/services/cache.service";

export class UserGateway {
  private _userEvents: UserEvents;
  private _cacheService: CacheService;
  constructor() {
    this._userEvents = userEvents;
    this._cacheService = cacheService;
  }

  registerEvents(io: Server, socket: Socket) {
    socket.on("hello", (data) => {
      console.log({ data });
      const result = this._userEvents.sayHello();
      socket.emit("sayHello", result);
    });

    socket.on(
      "sendMessage",
      async (data: { content: string; sendTo: string }) => {
        // try/catch: an error thrown in an async listener would otherwise be
        // an unhandled rejection and crash the server
        try {
          const user = socket.data.user;
          const { chat, message } = await this._userEvents.sendMessage(
            data,
            user,
          );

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
        } catch (error: any) {
          socket.emit("custom_error", error.message);
        }
      },
    );

    socket.on(
      "sendGroupMessage",
      async (data: { content: string; groupId: string }) => {
        try {
          const user = socket.data.user;
          const { chat, message } = await this._userEvents.sendGroupMessage(
            data,
            user,
          );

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
        } catch (error: any) {
          socket.emit("custom_error", error.message);
        }
      },
    );

    // join the room of a group (the room name is the group id)
    socket.on("join_room", async (data: { roomId: string }) => {
      try {
        // only members may join: the room receives every group message
        await this._userEvents.joinRoom(data, socket.data.user);
        await socket.join(data.roomId);
      } catch (error: any) {
        socket.emit("custom_error", error.message);
      }
    });
  }
}

export default new UserGateway();
