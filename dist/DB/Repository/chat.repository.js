"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatRepository = void 0;
const chat_model_1 = __importDefault(require("../Model/chat/chat.model"));
const base_repository_1 = require("./base.repository");
class ChatRepository extends base_repository_1.DbRepository {
    constructor() {
        super(chat_model_1.default);
    }
}
exports.ChatRepository = ChatRepository;
exports.default = new ChatRepository();
