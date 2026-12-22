const token = localStorage.getItem("token");
if (!token) {
  window.location.href = "index.html";
}

const headers = {
  "Content-Type": "application/json; charset=UTF-8",
  authorization: `Bearer ${token}`,
};

const avatar =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="20" fill="#cbd5e1"/><circle cx="20" cy="16" r="7" fill="#64748b"/><path d="M7 34c2-7 8-10 13-10s11 3 13 10" fill="#64748b"/></svg>',
  );

// show the default avatar when a picture fails to load
document.addEventListener(
  "error",
  (event) => {
    if (event.target.tagName === "IMG" && event.target.src !== avatar) {
      event.target.src = avatar;
    }
  },
  true,
);

let globalProfile = null;
let currentChatUser = null; // { _id, username, type: "ovo" | "group" }
const chats = {}; // userId or groupId -> [{ content, mine, at, fromName }]
let myGroups = []; // group ids: joined as socket rooms

const $ = (id) => document.getElementById(id);

// ------------------------------------------------------------ helpers
function logEvent(name, payload) {
  const li = document.createElement("li");
  const time = new Date().toLocaleTimeString();
  li.textContent = `${time}  ${name}  ${
    payload === undefined ? "" : JSON.stringify(payload)
  }`;
  $("eventLog").prepend(li);
  console.log(name, payload);
}

function idOf(user) {
  return typeof user === "string" ? user : user?._id;
}

function nameOf(user) {
  if (typeof user === "string") return user;
  return (
    user?.username ||
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
    user?._id
  );
}

function imageOf(user) {
  return user?.profilePicPath
    ? `${baseURL}/uploads/${user.profilePicPath}`
    : avatar;
}

// ------------------------------------------------------------ profile
async function getUserData() {
  try {
    const response = await fetch(`${baseURL}/user/get-profile`, { headers });
    const body = await response.json();

    if (!response.ok) {
      logEvent("get-profile failed", body.message);
      if (response.status === 401 || response.status === 400) logout();
      return;
    }

    const { user, groups } = body.data;
    globalProfile = user;

    $("profileImage").src = imageOf(user);
    $("userName").textContent = nameOf(user);
    showUsersData(user.friends || []);
    showGroupsData(groups || []);

    // join the room of every group, so its messages arrive even when closed
    myGroups = (groups || []).map((group) => group._id);
    joinGroupRooms();
  } catch (error) {
    logEvent("get-profile error", error.message);
  }
}

// the groups I am in: click one to chat in it
function showGroupsData(groups = []) {
  const list = $("chatGroups");
  list.innerHTML = "";

  if (!groups.length) {
    list.innerHTML = '<li class="muted">No groups yet.</li>';
    return;
  }

  for (const group of groups) {
    const li = document.createElement("li");
    li.className = "chatUser";
    li.dataset.groupId = group._id;
    li.title = `${group.participants.length} members`;

    const img = document.createElement("img");
    img.className = "avatar small";
    img.src = group.groupImage || avatar;
    img.alt = "";

    const span = document.createElement("span");
    span.textContent = group.groupName;

    const dot = document.createElement("span");
    dot.className = "unread";
    dot.id = `c_${group._id}`;

    li.dataset.userId = group._id; // used to highlight the open chat
    li.append(img, span, dot);
    li.addEventListener("click", () =>
      displayChatUser({
        _id: group._id,
        username: group.groupName,
        type: "group",
      }),
    );
    list.appendChild(li);
  }
}

function showUsersData(users = []) {
  const list = $("chatUsers");
  list.innerHTML = "";

  if (!users.length) {
    list.innerHTML =
      '<li class="muted">No friends yet. Open a chat by user ID below.</li>';
    return;
  }

  for (const user of users) {
    const li = document.createElement("li");
    li.className = "chatUser";
    li.dataset.userId = idOf(user);

    const img = document.createElement("img");
    img.className = "avatar small";
    img.src = imageOf(user);
    img.alt = "";

    const span = document.createElement("span");
    span.textContent = nameOf(user);

    const dot = document.createElement("span");
    dot.className = "unread";
    dot.id = `c_${idOf(user)}`;

    li.append(img, span, dot);
    li.addEventListener("click", () =>
      displayChatUser({ _id: idOf(user), username: nameOf(user) }),
    );
    list.append(li);
  }
}

// ------------------------------------------------------------ chat view
function displayChatUser(user) {
  currentChatUser = { type: "ovo", ...user };
  $("chatTitle").textContent =
    currentChatUser.type === "group"
      ? `Group: ${user.username}`
      : `Chat with ${user.username}`;
  $("messageInput").disabled = false;
  $("sendButton").disabled = false;
  $("messageInput").focus();

  document
    .querySelectorAll(".chatUser")
    .forEach((el) =>
      el.classList.toggle("active", el.dataset.userId === user._id),
    );
  $(`c_${user._id}`)?.classList.remove("show");

  renderMessages();
  loadChatHistory(user._id, currentChatUser.type);
}

// rooms belong to one socket connection: join again after every (re)connect
function joinGroupRooms() {
  if (!clientIo.connected) return;
  for (const roomId of myGroups) {
    clientIo.emit("join_room", { roomId });
  }
}

// get the conversation between the 2 users (endpoint to be built on the backend)
async function loadChatHistory(userId, type = "ovo") {
  try {
    const url = type === "group" ? groupHistoryURL(userId) : chatHistoryURL(userId);
    const response = await fetch(url, { headers });
    if (!response.ok) {
      logEvent("chat history not available", response.status);
      return;
    }
    const body = await response.json();
    const messages = body.data?.docs || [];
    const myId = globalProfile?._id;

    chats[userId] = messages.map((message) => ({
      content: message.content,
      mine: idOf(message.createdBy) === myId,
      at: message.createdAt,
      fromName: nameOf(message.createdBy),
    }));
    if (currentChatUser?._id === userId) renderMessages();
  } catch (error) {
    logEvent("chat history error", error.message);
  }
}

// short beep for incoming messages (no sound file needed)
function playNotify() {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  } catch {}
}

function renderMessages() {
  const list = $("messages");
  list.innerHTML = "";
  if (!currentChatUser) return;

  for (const message of chats[currentChatUser._id] || []) {
    const li = document.createElement("li");
    li.className = message.mine ? "mine" : "theirs";
    // in a group, say who wrote each incoming message
    if (!message.mine && message.fromName && currentChatUser.type === "group") {
      const who = document.createElement("small");
      who.className = "from";
      who.textContent = message.fromName;
      li.append(who, document.createElement("br"));
    }
    li.append(document.createTextNode(message.content));
    list.append(li);
  }
  list.scrollTop = list.scrollHeight;
}

function addMessage(userId, message) {
  (chats[userId] ||= []).push(message);
  if (currentChatUser?._id === userId) {
    renderMessages();
  } else if (!message.mine) {
    $(`c_${userId}`)?.classList.add("show");
  }
}

// ------------------------------------------------------------ socket
const clientIo = io(baseURL, {
  auth: { authorization: `Bearer ${token}` },
});

clientIo.on("connect", () => {
  $("socketStatus").textContent = "online";
  $("socketStatus").className = "status online";
  logEvent("connect", clientIo.id);
  joinGroupRooms();
});

clientIo.on("disconnect", (reason) => {
  $("socketStatus").textContent = "offline";
  $("socketStatus").className = "status";
  logEvent("disconnect", reason);
});

clientIo.on("connect_error", (error) => {
  $("socketStatus").textContent = "auth failed";
  $("socketStatus").className = "status error";
  logEvent("connect_error", error.message);
});

clientIo.on(EVENTS.customError, (error) => logEvent(EVENTS.customError, error));
clientIo.on(EVENTS.offline, (result) => logEvent(EVENTS.offline, result));
clientIo.on(EVENTS.sayHello, (result) => logEvent(EVENTS.sayHello, result));

// my message was saved: show it in every tab I have open
clientIo.on(EVENTS.successMessage, (data) => {
  logEvent(EVENTS.successMessage, data);
  // a group message comes back with groupId, a private one with sendTo
  const chatKey = data.groupId || data.sendTo;
  if (!chatKey) return;
  addMessage(chatKey, { content: data.content, mine: true, at: Date.now() });
});

// someone sent me a message
clientIo.on(EVENTS.newMessage, (data) => {
  logEvent(EVENTS.newMessage, data);
  const from = idOf(data.from) || idOf(data.createdBy);
  if (!from) return;
  // group message: file it under the group, and keep who wrote it
  addMessage(data.groupId || from, {
    content: data.content,
    mine: false,
    at: Date.now(),
    fromName: nameOf(data.from),
  });
  playNotify();
});

// ------------------------------------------------------------ UI events
$("messageForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const content = $("messageInput").value.trim();
  if (!content || !currentChatUser) return;

  // private chat => "sendMessage" { content, sendTo }
  // group chat   => "sendGroupMessage" { content, groupId }
  const isGroup = currentChatUser.type === "group";
  const eventName = isGroup ? EVENTS.sendGroupMessage : EVENTS.sendMessage;
  const payload = isGroup
    ? { content, groupId: currentChatUser._id }
    : { content, sendTo: currentChatUser._id };
  clientIo.emit(eventName, payload);
  logEvent(`emit ${eventName}`, payload);

  // the message is drawn when "successMessage" comes back (saved on the server)
  $("messageInput").value = "";
});

$("openChatForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const userId = $("otherUserId").value.trim();
  if (userId) displayChatUser({ _id: userId, username: userId });
});

$("sayHello").addEventListener("click", () => {
  clientIo.emit(EVENTS.hello, "hi");
  logEvent(`emit ${EVENTS.hello}`, "hi");
});

function logout() {
  localStorage.removeItem("token");
  clientIo.disconnect();
  window.location.href = "index.html";
}
$("logout").addEventListener("click", logout);

getUserData();
