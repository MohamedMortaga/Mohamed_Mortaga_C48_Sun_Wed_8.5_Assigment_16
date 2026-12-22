import chatService, { ChatService } from "../../chat/chat.service";
import { HUser } from "../../../DB/Model/user.model";
import {
  sendGroupMessageSchema,
  sendMessageSchema,
} from "../../chat/chat.validation";
import { validationFields } from "../../../common/validation";
import { SystemLanguageEnum } from "../../../common/enums/system.enum";
import { BadRequestException } from "../../../common/types/exceptions";

export class UserEvents {
  private _chatService: ChatService;

  constructor() {
    this._chatService = chatService;
  }

  sayHello() {
    return "Hello from user events";
  }

  async sendMessage(data: { sendTo: string; content: string }, user: HUser) {
    const validateData = sendMessageSchema(SystemLanguageEnum.EN).safeParse(
      data,
    );
    if (!validateData.success) {
      throw new BadRequestException(
        validateData.error.issues[0]?.message || "Validation Failed",
      );
    }

    const result = await this._chatService.sendMessage(
      validateData.data,
      user,
    );
    return result;
  }

  async sendGroupMessage(
    data: { groupId: string; content: string },
    user: HUser,
  ) {
    const validateData = sendGroupMessageSchema(
      SystemLanguageEnum.EN,
    ).safeParse(data);
    if (!validateData.success) {
      throw new BadRequestException(
        validateData.error.issues[0]?.message || "Validation Failed",
      );
    }

    return await this._chatService.sendGroupMessage(validateData.data, user);
  }

  async joinRoom(data: { roomId: string }, user: HUser) {
    const roomId = validationFields(SystemLanguageEnum.EN).id.safeParse(
      data?.roomId,
    );
    if (!roomId.success) {
      throw new BadRequestException("Invalid room id");
    }
    return await this._chatService.getGroupOfMember(roomId.data, user);
  }
}

export default new UserEvents();
