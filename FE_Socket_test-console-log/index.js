const clientIo = io("http://localhost:3000/", {
  auth: {
    authorization: localStorage.getItem("token"),
  },
});

clientIo.emit("hello", "hi");

clientIo.on("responseFromHello", (args) => {
  console.log({ args });
});

clientIo.on("custom_error", (error) => {
  console.log({ error });
});

clientIo.on("connect_error", (error) => {
  console.log({ error });
});

clientIo.on("offline", (result) => {
  console.log({ result });
});
clientIo.on("sayHello", (result) => {
  console.log({ sayHello: result });
});
