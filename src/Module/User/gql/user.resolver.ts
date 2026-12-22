import { IContext } from "../../../common/types/gql.type";
import { validationGQL } from "../../../Middleware/validation.middleware";
import userService, { UserService } from "../user.service";
import { getUserSchemaGQL } from "../user.validation";

export class UserResolver {
  private _userService: UserService;

  constructor() {
    this._userService = userService;
  }

  getProfile = async (parent: any, args: any, ctx: IContext) => {
    await ctx.user.populate([{ path: "friends" }]);
    return ctx.user;
  };
}

export default new UserResolver();
