import { IComment } from "../../common/interface/comment.interface";
import commentModel from "../Model/comment.model";
import { DbRepository } from "./base.repository";

export class CommentRepository extends DbRepository<IComment> {
  constructor() {
    super(commentModel);
  }
}

export default new CommentRepository();
