"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authorizationGQL = authorizationGQL;
const exceptions_1 = require("../common/types/exceptions");
// must run after the authentication middleware (needs req.user)
function authorization(roles = []) {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            throw new exceptions_1.ForbiddenException("You don't have access");
        }
        next();
    };
}
function authorizationGQL(user, roles = []) {
    if (!roles.includes(user.role)) {
        throw new exceptions_1.ForbiddenException("You don't have access");
    }
}
exports.default = authorization;
