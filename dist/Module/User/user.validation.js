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
exports.getUserSchemaGQL = exports.acceptFriendRequestSchema = exports.sendFriendRequestSchema = exports.uploadAssistPreSignSchema = exports.logoutSchema = void 0;
const z = __importStar(require("zod"));
const system_enum_1 = require("../../common/enums/system.enum");
const validation_1 = require("../../common/validation");
const logoutSchema = (lang) => {
    return z.object({
        body: z.object({
            // 0 => this device only, 1 => all devices
            action: z.enum(system_enum_1.LogoutActionEnum),
        }),
    });
};
exports.logoutSchema = logoutSchema;
const uploadAssistPreSignSchema = (lang) => {
    return z.object({
        body: z.object({
            ContentType: z.string(),
            originalName: z.string(),
        }),
    });
};
exports.uploadAssistPreSignSchema = uploadAssistPreSignSchema;
const sendFriendRequestSchema = (lang) => {
    return z.object({
        body: z.object({
            personId: (0, validation_1.validationFields)(lang).id,
            note: z.string().min(3).max(200),
        }),
    });
};
exports.sendFriendRequestSchema = sendFriendRequestSchema;
const acceptFriendRequestSchema = (lang) => {
    return z.object({
        params: z.object({
            requestId: (0, validation_1.validationFields)(lang).id,
        }),
    });
};
exports.acceptFriendRequestSchema = acceptFriendRequestSchema;
// GraphQL args come flat (no body/params/query wrapper)
const getUserSchemaGQL = (lang) => {
    return z.object({
        gender: z.enum(["male", "female"]).optional(),
    });
};
exports.getUserSchemaGQL = getUserSchemaGQL;
