import chatService, { ChatService } from "../chat.service";

export class ChatEvents {
  private _chatService: ChatService;

  constructor() {
    this._chatService = chatService;
  }
}

export default new ChatEvents();
