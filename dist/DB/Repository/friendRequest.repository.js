"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FriendRequestRepository = void 0;
const friendRequest_model_1 = __importDefault(require("../Model/friendRequest.model"));
const base_repository_1 = require("./base.repository");
class FriendRequestRepository extends base_repository_1.DbRepository {
    constructor() {
        super(friendRequest_model_1.default);
    }
}
exports.FriendRequestRepository = FriendRequestRepository;
exports.default = new FriendRequestRepository();
