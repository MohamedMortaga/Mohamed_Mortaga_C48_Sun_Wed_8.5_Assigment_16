import { Server, Socket } from "socket.io";
import chatEvents, { ChatEvents } from "./chat.events";

export class ChatGateway {
  private _chatEvents: ChatEvents;
  constructor() {
    this._chatEvents = chatEvents;
  }

  // chat events will be registered here (sendMessage lives in UserGateway for now)
  registerEvents(io: Server, socket: Socket) {}
}

export default new ChatGateway();
