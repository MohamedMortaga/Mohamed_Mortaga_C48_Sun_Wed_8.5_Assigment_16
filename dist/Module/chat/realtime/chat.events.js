"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatEvents = void 0;
const chat_service_1 = __importDefault(require("../chat.service"));
class ChatEvents {
    _chatService;
    constructor() {
        this._chatService = chat_service_1.default;
    }
}
exports.ChatEvents = ChatEvents;
exports.default = new ChatEvents();
