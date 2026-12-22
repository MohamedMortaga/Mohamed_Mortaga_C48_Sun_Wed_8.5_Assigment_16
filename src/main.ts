import express from "express";
import { pipeline } from "node:stream/promises";
import cors from "cors";
import { PORT } from "./config/config";
import globalErrMiddleware from "./Middleware/error.middleware";
import notFoundMiddleware from "./Middleware/notFound.middleware";
import authRouter from "./Module/Authentication/auth.controller";
import userRouter from "./Module/User/user.controller";
import postRouter from "./Module/post/post.controller";
import commentRouter from "./Module/comment/comment.controller";
import chatRouter from "./Module/chat/chat.controller";
import { dbConnection } from "./DB/connection.db";
import s3Service from "./common/services/s3.service";
import notificationService from "./common/services/notification.service";
// import { GraphQLBoolean, GraphQLObjectType, GraphQLSchema } from "graphql";
// import { createHandler } from "graphql-http/lib/use/express";
import { createHandler } from "graphql-http/lib/use/express";
import schema from "./graphql/schema";
import auth from "./Middleware/authentication.middleware";
import authorization from "./Middleware/authorization.middleware";
import { Server } from "socket.io";
import realtimeGateway from "./realtime/realtime.gateway";

async function bootstrap() {
  const app = express();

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

  app.use(
    cors({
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
    }),
    express.json(),
  );
  app.use("/assets", express.static("./assets"));
  await dbConnection();

  // test route for Application_FCM_FE ("Send Test Notification" posts { token } here)
  app.post("/", async (req, res) => {
    await notificationService.sendNotification({
      token: req.body.token,
      notification: {
        title: "Hello from Social Media",
        body: "This is a test notification",
      },
    });

    return res.json({ message: "Notification sent" });
  });

  app.use("/auth", authRouter);

  app.use("/user", userRouter);

  app.use("/post", postRouter);

  app.use("/comment", commentRouter);

  app.use("/chat", chatRouter);

  app.get("/uploads-pre-sign/*Key", async (req, res) => {
    const Key = req.params.Key.join("/");

    const filename =
      req.query.filename || req.params.Key[req.params.Key.length - 1];
    const url = await s3Service.getPreSignAsset({
      Key,
      isDownloadable: req.query.isDownloadable as string,
      filename: filename as string,
    });

    return res.json({ message: "done", url });

    // if (req.query.isDownloadable == "true") {
    //   res.setHeader("Content-Disposition", `attachment; filename=${filename}`);
    // }
  });

  // e.g. /uploads/SOCIAL_MEDIA_C48/<userId>/profilePic/<uuid>_pic.png?isDownloadable=true&filename=me.png
  app.get("/uploads/*Key", async (req, res) => {
    const Key = req.params.Key.join("/");

    const filename =
      req.query.filename || req.params.Key[req.params.Key.length - 1];
    const fileContent = await s3Service.getAsset({ Key });

    if (req.query.isDownloadable == "true") {
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    }

    await pipeline(fileContent as NodeJS.ReadableStream, res);
  });

  app.all("{/*dummy}", notFoundMiddleware);

  app.use(globalErrMiddleware);

  const httpServer = app.listen(PORT, () =>
    console.log(`Example app listening on port ${PORT}!`),
  );

  const io = new Server(httpServer, { cors: { origin: "*" } });

  await realtimeGateway.initializeIo(io);
}

bootstrap();
