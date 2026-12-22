import { MongoClient, ObjectId } from "mongodb";
// the DB connection string is set in the Lambda's environment variables
// (Configuration => Environment variables => MONGO_URI), never hardcoded here
const MONGO_URI = process.env.MONGO_URI;
const DB_NAME = "social_media_dev";

let client;

const connectDB = async () => {
  if (!client) {
    client = new MongoClient(MONGO_URI);
    await client.connect();
  }
  return client;
};

/**
 event : {
    Records:[
    {
        s3:{
            object:{
                Key
            }
        }
    }]
 }

 */
export const handler = async (event) => {
  const client = await connectDB();
  const db = client.db(DB_NAME);
  const userModel = db.collection("users");

  for (const record of event.Records) {
    try {
      let fullKey = decodeURIComponent(
        record.s3.object.key.replace(/\+/g, " "),
      );

      console.log("S3 key:", fullKey);

      const parts = fullKey.split("/");

      /*
            SOCIAL_APPLICATION/6aeb6869b9c17dcba0fde1e4/profile/bbc87dcd-8b4a-432b-b436-115b5628b492_one.jpg
            */

      const userId = parts[1];
      if (!userId) {
        console.log("Invalid key format:", fullKey);
        continue;
      }
      console.log({ fullKey });

      const result = await userModel.updateOne(
        { _id: new ObjectId(userId) },
        {
          $set: {
            profilePicPath: fullKey,
          },
        },
      );

      console.log({
        userId,
        matched: result.matchedCount,
        modified: result.modifiedCount,
      });
    } catch (error) {
      console.error("Lambda error for record:", error);
    }
  }

  return { statusCode: 200 };
};

const event = {
  Records: [
    {
      s3: {
        object: {
          key: "SOCIAL_MEDIA_C48/6afe0a0b490b9267a3feef93/profilePic/527e3103-3732-4de5-975d-8033c9ec294f_TUF 2021 white.png",
        },
      },
    },
  ],
};

handler(event);
