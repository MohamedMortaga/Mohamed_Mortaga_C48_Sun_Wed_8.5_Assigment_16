import * as postArgs from "./post.args.gql";
import postResolver from "./post.resolver";
import * as postTypes from "./post.type.gql";

class PostSchemaGQL {
  registerQuery() {
    return {
      getPostById: {
        type: postTypes.getPostByIdType,
        args: postArgs.getPostById,
        resolve: postResolver.getPost,
      },
    };
  }
}

export default new PostSchemaGQL();
