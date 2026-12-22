"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatGateway = void 0;
const chat_events_1 = __importDefault(require("./chat.events"));
class ChatGateway {
    _chatEvents;
    constructor() {
        this._chatEvents = chat_events_1.default;
    }
    // chat events will be registered here (sendMessage lives in UserGateway for now)
    registerEvents(io, socket) { }
}
exports.ChatGateway = ChatGateway;
exports.default = new ChatGateway();
