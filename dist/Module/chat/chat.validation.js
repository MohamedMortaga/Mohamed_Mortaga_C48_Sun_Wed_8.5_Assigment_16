"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.getGroupChatSchema = exports.sendGroupMessageSchema = exports.createGroupSchema = exports.sendMessageSchema = exports.getChatSchema = void 0;
const z = __importStar(require("zod"));
const validation_1 = require("../../common/validation");
// GET /chat?friendId=...&page=1&limit=20
const getChatSchema = (lang) => {
    return z.object({
        query: z.object({
            friendId: (0, validation_1.validationFields)(lang).id,
            page: z.coerce.number().int().min(1).optional(),
            limit: z.coerce.number().int().min(1).max(100).optional(),
        }),
    });
};
exports.getChatSchema = getChatSchema;
// socket "sendMessage" payload
const sendMessageSchema = (lang) => {
    return z.object({
        content: z.string().trim().min(1).max(2000),
        sendTo: (0, validation_1.validationFields)(lang).id,
    });
};
exports.sendMessageSchema = sendMessageSchema;
// POST /chat/create-group
const createGroupSchema = (lang) => {
    return z.object({
        body: z.object({
            groupName: z.string().trim().min(2).max(50),
            participants: z.array((0, validation_1.validationFields)(lang).id).min(1).max(100),
        }),
    });
};
exports.createGroupSchema = createGroupSchema;
// socket "sendGroupMessage" payload
const sendGroupMessageSchema = (lang) => {
    return z.object({
        content: z.string().trim().min(1).max(2000),
        groupId: (0, validation_1.validationFields)(lang).id,
    });
};
exports.sendGroupMessageSchema = sendGroupMessageSchema;
// GET /chat/group?groupId=...&page=1&limit=20
const getGroupChatSchema = (lang) => {
    return z.object({
        query: z.object({
            groupId: (0, validation_1.validationFields)(lang).id,
            page: z.coerce.number().int().min(1).optional(),
            limit: z.coerce.number().int().min(1).max(100).optional(),
        }),
    });
};
exports.getGroupChatSchema = getGroupChatSchema;
