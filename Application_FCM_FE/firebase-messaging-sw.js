importScripts(
  "https://www.gstatic.com/firebasejs/10.7.0/firebase-app-compat.js",
);
importScripts(
  "https://www.gstatic.com/firebasejs/10.7.0/firebase-messaging-compat.js",
);

firebase.initializeApp({
  apiKey: "AIzaSyClI5DHPnuauurWghOcBeNHg0XItFcirxg",
  authDomain: "node-js-as.firebaseapp.com",
  projectId: "node-js-as",
  storageBucket: "node-js-as.firebasestorage.app",
  messagingSenderId: "654139136145",
  appId: "1:654139136145:web:46e35549c156ba15018730",
  measurementId: "G-VSVN87BG22"
});

const messaging = firebase.messaging();
