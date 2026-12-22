"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationService = void 0;
const firebase_admin_1 = require("firebase-admin");
const messaging_1 = require("firebase-admin/messaging");
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
class NotificationService {
    _client;
    constructor() {
        this._client = (0, firebase_admin_1.initializeApp)({
            credential: (0, firebase_admin_1.cert)(JSON.parse((0, node_fs_1.readFileSync)((0, node_path_1.resolve)("./src/config/node-js-as-firebase-adminsdk-fbsvc-66d3ed1997.json"), { encoding: "utf-8" }))),
        });
    }
    async sendNotification({ token, notification, }) {
        await (0, messaging_1.getMessaging)(this._client).send({
            token,
            notification,
        });
    }
    async sendNotifications({ tokens, notification, }) {
        await Promise.all(tokens.map((token) => this.sendNotification({ token, notification })));
    }
}
exports.NotificationService = NotificationService;
exports.default = new NotificationService();
