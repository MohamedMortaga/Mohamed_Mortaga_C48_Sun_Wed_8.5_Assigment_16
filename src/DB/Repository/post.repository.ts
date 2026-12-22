import { IPost } from "../../common/interface/post.interface";
import postModel from "../Model/post.model";
import { HUser } from "../Model/user.model";
import { DbRepository } from "./base.repository";
import { PrivacyEnum } from "../../common/enums/post.enum";
import { Id } from "../../common/types/system.type";

export class PostRepository extends DbRepository<IPost> {
  constructor() {
    super(postModel);
  }

  getPrivacyFilter(user: HUser) {
    return {
      $or: [
        {
          privacy: PrivacyEnum.PUBLIC,
        },
        {
          createdBy: user._id,
        },
        {
          createdBy: { $in: user.friends as Id[] },
          privacy: PrivacyEnum.FRIENDS,
        },
      ],
    };
  }
}

export default new PostRepository();
