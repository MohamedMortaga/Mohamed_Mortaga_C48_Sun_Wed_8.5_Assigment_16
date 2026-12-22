import { ExtendedError, Server, Socket } from "socket.io";
import { authRealTime } from "../Middleware/authentication.middleware";
import cacheService, { CacheService } from "../common/services/cache.service";
import userGateway, { UserGateway } from "../Module/User/realtime/user.gateway";
import chatGateway, { ChatGateway } from "../Module/chat/realtime/chat.gateway";

export class RealtimeGateway {
  private _io!: Server;
  private _cacheService: CacheService;
  private _userGateway: UserGateway;
  private _chatGateway: ChatGateway;

  constructor() {
    this._cacheService = cacheService;
    this._userGateway = userGateway;
    this._chatGateway = chatGateway;
  }

  private _authMiddleware = async (
    socket: Socket,
    next: (err?: ExtendedError) => void,
  ) => {
    try {
      socket.data = await authRealTime(socket.handshake.auth.authorization);

      next();
    } catch (error: any) {
      next(error);
    }
  };

  private _disconnect = async (socket: Socket) => {
    await this._cacheService.removeFromSet({
      key: this._cacheService.realtimeKey(socket.data.user._id),
      value: socket.id,
    });

    const connectedSockets = await this._cacheService.getAllMembersFromSet({
      key: this._cacheService.realtimeKey(socket.data.user._id),
    });

    if (!connectedSockets.length) {
      this._io.emit("offline", `${socket.data.user._id} is offline`);
    }
  };

  async initializeIo(io: Server) {
    this._io = io;

    // no socket survives a restart: ids left in Redis by a stop or crash
    // would keep those users "online" forever, so start clean
    const staleKeys = await this._cacheService.getAllKeys("SOCKET::");
    if (staleKeys.length) {
      await this._cacheService.delKey(staleKeys);
    }

    this._io.use(this._authMiddleware);

    this._io.on("connection", async (socket: Socket) => {
      try {
        const userId = socket.data.user._id;

        // register the events BEFORE any await: events the client sends while
        // we wait for Redis would otherwise arrive with no listener and be lost
        this._userGateway.registerEvents(io, socket);
        this._chatGateway.registerEvents(io, socket);

        socket.on("disconnect", async () => {
          await this._disconnect(socket);
        });

        await this._cacheService.addToSet({
          key: this._cacheService.realtimeKey(userId),
          value: socket.id,
        });

        // closed while we were saving it (fast refresh): "disconnect" already
        // ran before the id was added, so clean it up now or it stays forever
        if (socket.disconnected) {
          await this._disconnect(socket);
          return;
        }

        console.log("connected");
      } catch (error: any) {
        socket.emit("custom_error", error.message);
      }
    });
  }
}

export default new RealtimeGateway();
