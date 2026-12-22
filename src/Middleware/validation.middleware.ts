import type { NextFunction, Request, Response } from "express";
import { SystemLanguageEnum } from "../common/enums/system.enum";
import { BadRequestException } from "../common/types/exceptions";
import { ZodType } from "zod";
import { IContext } from "../common/types/gql.type";
import { GraphQLError } from "graphql";
import ToGQLException from "../graphql/exception";

function validation(schema: (lang: SystemLanguageEnum) => ZodType) {
  return (req: Request, res: Response, next: NextFunction) => {
    const language = (req.headers["accept-language"] ||
      SystemLanguageEnum.EN) as SystemLanguageEnum;

    const validateData = schema(language).safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
      file: req.file,
      files: req.files,
    });

    if (!validateData.success) {
      throw new BadRequestException("Validation Failed", {
        issues: validateData.error.issues,
      });
    }

    req.validateData = validateData.data;
    next();
  };
}

export function validationGQL(
  schema: (lang: SystemLanguageEnum) => ZodType,
  args: any,
  ctx: IContext,
) {
  const language = (ctx.req.headers["accept-language"] ||
    SystemLanguageEnum.EN) as SystemLanguageEnum;

  const validateData = schema(language).safeParse(args);

  if (!validateData.success) {
    throw ToGQLException(
      new BadRequestException("Validation Failed", {
        issues: validateData.error.issues,
      }),
    );

    // throw new GraphQLError("Validation Error", {
    //   extensions: {
    //     status: 400,
    //     issues: validateData.error.issues,
    //   },
    // });
  }

  ctx.req.validateData = validateData.data;
}

export default validation;
