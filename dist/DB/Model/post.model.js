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
exports.reactionSchema = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const post_enum_1 = require("../../common/enums/post.enum");
exports.reactionSchema = new mongoose_1.default.Schema({
    reaction: {
        type: Number,
        enum: post_enum_1.ReactionEnum,
    },
    createdBy: {
        type: mongoose_1.Types.ObjectId,
        required: true,
        ref: "Users",
    },
}, {
    timestamps: true,
});
const postSchema = new mongoose_1.default.Schema({
    content: {
        type: String,
        required: function () {
            return !this.attachments.length;
        },
    },
    attachments: [String],
    allowShare: {
        type: Boolean,
        default: true,
    },
    createdBy: {
        type: mongoose_1.Types.ObjectId,
        required: true,
        ref: "Users",
    },
    mentions: [
        {
            type: mongoose_1.Types.ObjectId,
            ref: "Users",
        },
    ],
    sharedBy: [
        {
            type: mongoose_1.Types.ObjectId,
            ref: "Users",
        },
    ],
    privacy: {
        type: Number,
        enum: post_enum_1.PrivacyEnum,
        default: post_enum_1.PrivacyEnum.PUBLIC,
    },
    reactions: [exports.reactionSchema],
    folderId: String,
}, {
    timestamps: true,
    optimisticConcurrency: true,
    toJSON: {
        virtuals: true,
    },
    strictQuery: true,
});
const postModel = mongoose_1.default.model("Posts", postSchema);
exports.default = postModel;
