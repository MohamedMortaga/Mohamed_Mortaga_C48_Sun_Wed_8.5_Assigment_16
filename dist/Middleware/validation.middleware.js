"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.validationGQL = validationGQL;
const system_enum_1 = require("../common/enums/system.enum");
const exceptions_1 = require("../common/types/exceptions");
const exception_1 = __importDefault(require("../graphql/exception"));
function validation(schema) {
    return (req, res, next) => {
        const language = (req.headers["accept-language"] ||
            system_enum_1.SystemLanguageEnum.EN);
        const validateData = schema(language).safeParse({
            body: req.body,
            params: req.params,
            query: req.query,
            file: req.file,
            files: req.files,
        });
        if (!validateData.success) {
            throw new exceptions_1.BadRequestException("Validation Failed", {
                issues: validateData.error.issues,
            });
        }
        req.validateData = validateData.data;
        next();
    };
}
function validationGQL(schema, args, ctx) {
    const language = (ctx.req.headers["accept-language"] ||
        system_enum_1.SystemLanguageEnum.EN);
    const validateData = schema(language).safeParse(args);
    if (!validateData.success) {
        throw (0, exception_1.default)(new exceptions_1.BadRequestException("Validation Failed", {
            issues: validateData.error.issues,
        }));
        // throw new GraphQLError("Validation Error", {
        //   extensions: {
        //     status: 400,
        //     issues: validateData.error.issues,
        //   },
        // });
    }
    ctx.req.validateData = validateData.data;
}
exports.default = validation;
