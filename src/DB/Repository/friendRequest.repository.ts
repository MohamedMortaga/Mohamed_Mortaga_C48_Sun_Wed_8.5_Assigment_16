import { IFriendRequest } from "../../common/interface/friendRequest.interface";
import friendRequestModel from "../Model/friendRequest.model";
import { DbRepository } from "./base.repository";

export class FriendRequestRepository extends DbRepository<IFriendRequest> {
  constructor() {
    super(friendRequestModel);
  }
}

export default new FriendRequestRepository();
