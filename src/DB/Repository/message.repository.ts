import { IMessage } from "../../common/interface/chat.interface";
import messageModel from "../Model/chat/message.model";
import { DbRepository } from "./base.repository";

export class MessageRepository extends DbRepository<IMessage> {
  constructor() {
    super(messageModel);
  }
}

export default new MessageRepository();
