import { messaging } from "./firebase.js";

const VAPID_KEY = "BPgEXxs1SNDaHXK4D6RwiR0TnQlAuNULJ1UAk8dU06J2Vpsjice84nftGpmV_rNX946cQZXEe3yke2hAg0RqiHs";
const BACKEND_URL = "http://localhost:3000/";

let serviceWorkerRegistration = null;

// ✅ Register Service Worker
async function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    serviceWorkerRegistration = await navigator.serviceWorker.register("/firebase-messaging-sw.js");
    console.log("✅ Service Worker registered");
  }
}
registerServiceWorker();

// ✅ Get Token
async function getFcmToken() {
  try {
    const permission = await Notification.requestPermission();

    if (permission !== "granted") {
      alert("Permission denied");
      return;
    }

    const token = await messaging.getToken({
      vapidKey: VAPID_KEY,
      serviceWorkerRegistration,
    });

    console.log("🔥 TOKEN:", token);

    $("#tokenBox").val(token);
    $("#status").html(`<span class="text-success">Token generated</span>`);

  } catch (err) {
    console.error(err);
  }
}

$("#getTokenBtn").click(getFcmToken);

// ✅ Foreground Notifications (IMPORTANT)
messaging.onMessage((payload) => {
  new Notification(payload.notification?.title ?? "New Notification", {
    body: payload.notification?.body ?? "You have a message",
    icon: "/firebase-logo.png",
  });
});

// ✅ Send Notification
$("#sendTestBtn").click(() => {
  const token = $("#tokenBox").val();

  if (!token) return alert("Token is empty!");

  $.ajax({
    url: BACKEND_URL,
    method: "POST",
    contentType: "application/json",
    data: JSON.stringify({ token }),
    success: () => {
      $("#status").html(`<span class="text-success">Notification sent</span>`);
    },
    error: () => {
      $("#status").html(`<span class="text-danger">Failed</span>`);
    }
  });
});