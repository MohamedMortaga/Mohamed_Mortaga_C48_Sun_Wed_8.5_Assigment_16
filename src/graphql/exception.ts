import { GraphQLError } from "graphql";
import ApplicationException from "../common/types/error.type";

function ToGQLException(exception: ApplicationException) {
  throw new GraphQLError(exception.message, {
    extensions: {
      status: exception.status,
      stack: exception.stack,
      cause: exception.cause,
    },
  });
}

export default ToGQLException;
