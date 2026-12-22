// Backend address. Open these pages with Live Server on port 5500:
// the backend's CORS list allows http://localhost:5500.
const baseURL = "http://localhost:3000";

// Socket event names in one place. The chat events don't exist on the
// backend yet: rename them here to match what the lecture builds.
const EVENTS = {
  // already on the backend
  customError: "custom_error",
  offline: "offline",
  hello: "hello",
  sayHello: "sayHello",

  // chat (to be built on the backend)
  sendMessage: "sendMessage", // client -> server: { content, sendTo }
  sendGroupMessage: "sendGroupMessage", // client -> server: { content, groupId }
  successMessage: "successMessage", // server -> sender: the saved message
  newMessage: "newMessage", // server -> receiver: { content, from }
};

// REST endpoint for the chat history with one friend (newest 50 messages)
const chatHistoryURL = (friendId) =>
  `${baseURL}/chat?friendId=${encodeURIComponent(friendId)}&page=1&limit=50`;

// REST endpoint for the history of one group (newest 50 messages)
const groupHistoryURL = (groupId) =>
  `${baseURL}/chat/group?groupId=${encodeURIComponent(groupId)}&page=1&limit=50`;
