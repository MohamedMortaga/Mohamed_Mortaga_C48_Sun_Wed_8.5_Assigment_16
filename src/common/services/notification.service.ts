import { App, cert, initializeApp } from "firebase-admin";
import { getMessaging } from "firebase-admin/messaging";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
export class NotificationService {
  private _client: App;

  constructor() {
    this._client = initializeApp({
      credential: cert(
        JSON.parse(
          readFileSync(
            resolve(
              "./src/config/node-js-as-firebase-adminsdk-fbsvc-66d3ed1997.json",
            ),
            { encoding: "utf-8" },
          ),
        ),
      ),
    });
  }

  async sendNotification({
    token,
    notification,
  }: {
    token: string;
    notification: {
      body: string;
      title: string;
      imageUrl?: string;
    };
  }) {
    await getMessaging(this._client).send({
      token,
      notification,
    });
  }

  async sendNotifications({
    tokens,
    notification,
  }: {
    tokens: string[];
    notification: {
      body: string;
      title: string;
      imageUrl?: string;
    };
  }) {
    await Promise.all(
      tokens.map((token) => this.sendNotification({ token, notification })),
    );
  }
}

export default new NotificationService();
