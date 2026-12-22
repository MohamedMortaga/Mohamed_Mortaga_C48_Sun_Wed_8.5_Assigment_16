"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserEvents = void 0;
const chat_service_1 = __importDefault(require("../../chat/chat.service"));
const chat_validation_1 = require("../../chat/chat.validation");
const validation_1 = require("../../../common/validation");
const system_enum_1 = require("../../../common/enums/system.enum");
const exceptions_1 = require("../../../common/types/exceptions");
class UserEvents {
    _chatService;
    constructor() {
        this._chatService = chat_service_1.default;
    }
    sayHello() {
        return "Hello from user events";
    }
    async sendMessage(data, user) {
        const validateData = (0, chat_validation_1.sendMessageSchema)(system_enum_1.SystemLanguageEnum.EN).safeParse(data);
        if (!validateData.success) {
            throw new exceptions_1.BadRequestException(validateData.error.issues[0]?.message || "Validation Failed");
        }
        const result = await this._chatService.sendMessage(validateData.data, user);
        return result;
    }
    async sendGroupMessage(data, user) {
        const validateData = (0, chat_validation_1.sendGroupMessageSchema)(system_enum_1.SystemLanguageEnum.EN).safeParse(data);
        if (!validateData.success) {
            throw new exceptions_1.BadRequestException(validateData.error.issues[0]?.message || "Validation Failed");
        }
        return await this._chatService.sendGroupMessage(validateData.data, user);
    }
    async joinRoom(data, user) {
        const roomId = (0, validation_1.validationFields)(system_enum_1.SystemLanguageEnum.EN).id.safeParse(data?.roomId);
        if (!roomId.success) {
            throw new exceptions_1.BadRequestException("Invalid room id");
        }
        return await this._chatService.getGroupOfMember(roomId.data, user);
    }
}
exports.UserEvents = UserEvents;
exports.default = new UserEvents();
