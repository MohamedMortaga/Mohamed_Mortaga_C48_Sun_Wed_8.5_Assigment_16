"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const promises_1 = require("node:stream/promises");
const cors_1 = __importDefault(require("cors"));
const config_1 = require("./config/config");
const error_middleware_1 = __importDefault(require("./Middleware/error.middleware"));
const notFound_middleware_1 = __importDefault(require("./Middleware/notFound.middleware"));
const auth_controller_1 = __importDefault(require("./Module/Authentication/auth.controller"));
const user_controller_1 = __importDefault(require("./Module/User/user.controller"));
const post_controller_1 = __importDefault(require("./Module/post/post.controller"));
const comment_controller_1 = __importDefault(require("./Module/comment/comment.controller"));
const chat_controller_1 = __importDefault(require("./Module/chat/chat.controller"));
const connection_db_1 = require("./DB/connection.db");
const s3_service_1 = __importDefault(require("./common/services/s3.service"));
const notification_service_1 = __importDefault(require("./common/services/notification.service"));
const socket_io_1 = require("socket.io");
const realtime_gateway_1 = __importDefault(require("./realtime/realtime.gateway"));
async function bootstrap() {
    const app = (0, express_1.default)();
    // const schema = new GraphQLSchema({
    //   query: new GraphQLObjectType({
    //     name: "mutation",
    //     fields: {
    //       hello: {
    //         type: GraphQLBoolean,
    //         resolve: () => true,
    //       },
    //     },
    //   }),
    // });
    // app.all("/graphql", createHandler({ schema }));
    // app.all(
    //   "/graphql",
    //   auth(),
    //   createHandler({
    //     schema,
    //     context(req) {
    //       return { user: req.raw.user, payload: req.raw.payload, req: req.raw };
    //     },
    //   }),
    // );
    app.use((0, cors_1.default)({
        origin: function (requestOrigin, cb) {
            // if (!requestOrigin) {
            //   cb(
            //     new Error("You can't use testing tools", {
            //       cause: { status: 400 },
            //     }),
            //   );
            //   return;
            // }
            cb(null, [
                "http://localhost:3200",
                "http://localhost:4100",
                "http://localhost:4200",
                "http://localhost:5500",
                // VS Code Live Server opens pages on 127.0.0.1 by default
                "http://127.0.0.1:5500",
            ]);
        },
    }), express_1.default.json());
    app.use("/assets", express_1.default.static("./assets"));
    await (0, connection_db_1.dbConnection)();
    // test route for Application_FCM_FE ("Send Test Notification" posts { token } here)
    app.post("/", async (req, res) => {
        await notification_service_1.default.sendNotification({
            token: req.body.token,
            notification: {
                title: "Hello from Social Media",
                body: "This is a test notification",
            },
        });
        return res.json({ message: "Notification sent" });
    });
    app.use("/auth", auth_controller_1.default);
    app.use("/user", user_controller_1.default);
    app.use("/post", post_controller_1.default);
    app.use("/comment", comment_controller_1.default);
    app.use("/chat", chat_controller_1.default);
    app.get("/uploads-pre-sign/*Key", async (req, res) => {
        const Key = req.params.Key.join("/");
        const filename = req.query.filename || req.params.Key[req.params.Key.length - 1];
        const url = await s3_service_1.default.getPreSignAsset({
            Key,
            isDownloadable: req.query.isDownloadable,
            filename: filename,
        });
        return res.json({ message: "done", url });
        // if (req.query.isDownloadable == "true") {
        //   res.setHeader("Content-Disposition", `attachment; filename=${filename}`);
        // }
    });
    // e.g. /uploads/SOCIAL_MEDIA_C48/<userId>/profilePic/<uuid>_pic.png?isDownloadable=true&filename=me.png
    app.get("/uploads/*Key", async (req, res) => {
        const Key = req.params.Key.join("/");
        const filename = req.query.filename || req.params.Key[req.params.Key.length - 1];
        const fileContent = await s3_service_1.default.getAsset({ Key });
        if (req.query.isDownloadable == "true") {
            res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
        }
        await (0, promises_1.pipeline)(fileContent, res);
    });
    app.all("{/*dummy}", notFound_middleware_1.default);
    app.use(error_middleware_1.default);
    const httpServer = app.listen(config_1.PORT, () => console.log(`Example app listening on port ${config_1.PORT}!`));
    const io = new socket_io_1.Server(httpServer, { cors: { origin: "*" } });
    await realtime_gateway_1.default.initializeIo(io);
}
bootstrap();
