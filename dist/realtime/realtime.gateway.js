"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RealtimeGateway = void 0;
const authentication_middleware_1 = require("../Middleware/authentication.middleware");
const cache_service_1 = __importDefault(require("../common/services/cache.service"));
const user_gateway_1 = __importDefault(require("../Module/User/realtime/user.gateway"));
const chat_gateway_1 = __importDefault(require("../Module/chat/realtime/chat.gateway"));
class RealtimeGateway {
    _io;
    _cacheService;
    _userGateway;
    _chatGateway;
    constructor() {
        this._cacheService = cache_service_1.default;
        this._userGateway = user_gateway_1.default;
        this._chatGateway = chat_gateway_1.default;
    }
    _authMiddleware = async (socket, next) => {
        try {
            socket.data = await (0, authentication_middleware_1.authRealTime)(socket.handshake.auth.authorization);
            next();
        }
        catch (error) {
            next(error);
        }
    };
    _disconnect = async (socket) => {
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
    async initializeIo(io) {
        this._io = io;
        // no socket survives a restart: ids left in Redis by a stop or crash
        // would keep those users "online" forever, so start clean
        const staleKeys = await this._cacheService.getAllKeys("SOCKET::");
        if (staleKeys.length) {
            await this._cacheService.delKey(staleKeys);
        }
        this._io.use(this._authMiddleware);
        this._io.on("connection", async (socket) => {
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
            }
            catch (error) {
                socket.emit("custom_error", error.message);
            }
        });
    }
}
exports.RealtimeGateway = RealtimeGateway;
exports.default = new RealtimeGateway();
