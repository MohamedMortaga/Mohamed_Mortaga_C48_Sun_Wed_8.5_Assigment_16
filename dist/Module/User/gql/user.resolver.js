"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserResolver = void 0;
const user_service_1 = __importDefault(require("../user.service"));
class UserResolver {
    _userService;
    constructor() {
        this._userService = user_service_1.default;
    }
    getProfile = async (parent, args, ctx) => {
        await ctx.user.populate([{ path: "friends" }]);
        return ctx.user;
    };
}
exports.UserResolver = UserResolver;
exports.default = new UserResolver();
