"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommentRepository = void 0;
const comment_model_1 = __importDefault(require("../Model/comment.model"));
const base_repository_1 = require("./base.repository");
class CommentRepository extends base_repository_1.DbRepository {
    constructor() {
        super(comment_model_1.default);
    }
}
exports.CommentRepository = CommentRepository;
exports.default = new CommentRepository();
