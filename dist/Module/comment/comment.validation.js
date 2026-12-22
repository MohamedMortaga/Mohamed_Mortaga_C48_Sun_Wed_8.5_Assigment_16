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
exports.createReplyCommentSchema = exports.createCommentSchema = void 0;
const z = __importStar(require("zod"));
const validation_1 = require("../../common/validation");
const createCommentSchema = (lang) => {
    return z
        .object({
        body: z.object({
            content: z.string().min(5).max(10000).optional(),
            mentions: z.array((0, validation_1.validationFields)(lang).id).min(1).max(5).optional(),
        }),
        files: z.any().optional(),
        params: z.object({
            postId: (0, validation_1.validationFields)(lang).id,
        }),
    })
        .superRefine((value, ctx) => {
        if (!value.body.content?.length && !value.files?.length) {
            ctx.addIssue({
                code: "custom",
                message: "You need to add Content At least",
            });
        }
        // `value.body.mentions &&` like the instructor's fix in updatePostSchema
        // (without it, a comment with no mentions fails: undefined != 0)
        if (value.body.mentions &&
            value.body.mentions?.length != [...new Set(value.body.mentions)].length) {
            ctx.addIssue({
                code: "custom",
                path: ["mentions"],
                message: "There's duplication in mentions",
            });
        }
    });
};
exports.createCommentSchema = createCommentSchema;
const createReplyCommentSchema = (lang) => {
    return z
        .object({
        body: z.object({
            content: z.string().min(5).max(10000).optional(),
            mentions: z.array((0, validation_1.validationFields)(lang).id).min(1).max(5).optional(),
        }),
        files: z.any().optional(),
        params: z.object({
            postId: (0, validation_1.validationFields)(lang).id,
            commentId: (0, validation_1.validationFields)(lang).id,
        }),
    })
        .superRefine((value, ctx) => {
        if (!value.body.content?.length && !value.files?.length) {
            ctx.addIssue({
                code: "custom",
                message: "You need to add Content At least",
            });
        }
        if (value.body.mentions &&
            value.body.mentions?.length != [...new Set(value.body.mentions)].length) {
            ctx.addIssue({
                code: "custom",
                path: ["mentions"],
                message: "There's duplication in mentions",
            });
        }
    });
};
exports.createReplyCommentSchema = createReplyCommentSchema;
