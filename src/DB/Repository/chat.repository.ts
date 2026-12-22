import { IChat } from "../../common/interface/chat.interface";
import chatModel from "../Model/chat/chat.model";
import { DbRepository } from "./base.repository";

export class ChatRepository extends DbRepository<IChat> {
  constructor() {
    super(chatModel);
  }
}

export default new ChatRepository();
