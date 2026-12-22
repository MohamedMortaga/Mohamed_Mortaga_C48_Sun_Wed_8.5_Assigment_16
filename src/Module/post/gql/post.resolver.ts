import { RoleEnum } from "../../../common/enums/user.enum";
import { IContext } from "../../../common/types/gql.type";
import { authGQL } from "../../../Middleware/authentication.middleware";
import { authorizationGQL } from "../../../Middleware/authorization.middleware";
import postService, { PostService } from "../post.service";

export class PostResolver {
  private _postService: PostService;

  constructor() {
    this._postService = postService;
  }

  getPost = async (
    parent: any,
    args: { postId: string },
    context: IContext,
  ) => {
    return await this._postService.getPostById(args.postId);
  };
}

export default new PostResolver();
