"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authGQL = authGQL;
exports.authRealTime = authRealTime;
const token_enum_1 = require("../common/enums/token.enum");
const exceptions_1 = require("../common/types/exceptions");
const token_service_1 = __importDefault(require("../common/services/token.service"));
const cache_service_1 = __importDefault(require("../common/services/cache.service"));
async function verifyBearerToken(token, tokenType = token_enum_1.TokenTypeEnum.ACCESS) {
    const { user, payload } = await token_service_1.default.checkToken({
        token,
        tokenType,
    });
    if (await cache_service_1.default.isExists(cache_service_1.default.getUserRevokeTokenKey({
        userId: payload.sub,
        jti: payload.jti,
    }))) {
        throw new exceptions_1.UnAuthorizedException("logged-out, Please login again");
    }
    // password reset / logout from all devices => older tokens are invalid
    // (no changeCredentialTime => Number(undefined) = NaN => check is false)
    if (payload.iat < Number(user.changeCredentialTime) / 1000) {
        throw new exceptions_1.UnAuthorizedException("logged-out, Please login again");
    }
    return { user, payload };
}
function auth(tokenType = token_enum_1.TokenTypeEnum.ACCESS) {
    return async function (req, res, next) {
        const authorization = req.headers.authorization;
        if (!authorization) {
            throw new exceptions_1.UnAuthorizedException("You need to login");
        }
        const [key, credential] = authorization.split(" ");
        switch (key) {
            case "Basic":
                // Basic login isn't implemented => reject instead of letting the request
                // through without a user (and never log the decoded email:password)
                throw new exceptions_1.UnAuthorizedException("Basic authorization not supported");
            case "Bearer":
                const { user, payload } = await verifyBearerToken(credential, tokenType);
                req.user = user;
                req.payload = payload;
                break;
            default:
                throw new exceptions_1.UnAuthorizedException("Invalid authorization type");
        }
        next();
    };
}
async function authGQL(ctx) {
    const { req } = ctx;
    const authorization = req.headers.authorization;
    if (!authorization) {
        throw new exceptions_1.UnAuthorizedException("You need to login");
    }
    const [key, credential] = authorization.split(" ");
    const { user, payload } = await verifyBearerToken(credential);
    req.user = user;
    req.payload = payload;
}
async function authRealTime(authorization) {
    if (!authorization) {
        throw new exceptions_1.UnAuthorizedException("You need to login");
    }
    // the video sends the raw token; our Socket_Chat_App sends "Bearer <token>":
    // accept both
    const [key, credential] = authorization.split(" ");
    return await verifyBearerToken(credential ?? key);
}
exports.default = auth;
