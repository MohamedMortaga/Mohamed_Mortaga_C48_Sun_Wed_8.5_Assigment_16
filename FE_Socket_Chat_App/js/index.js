const form = document.getElementById("loginForm");
const errorBox = document.getElementById("loginError");

if (localStorage.getItem("token")) {
  window.location.href = "chat.html";
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  errorBox.textContent = "";

  const data = {
    email: document.getElementById("email").value.trim(),
    password: document.getElementById("password").value,
  };

  try {
    const response = await fetch(`${baseURL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=UTF-8" },
      body: JSON.stringify(data),
    });
    const body = await response.json();

    if (!response.ok || !body.data?.access_token) {
      // the backend sends errors as { errMsg } (e.g. "Confirm your email first")
      errorBox.textContent =
        body.errMsg || body.message || "Invalid email or password";
      return;
    }

    localStorage.setItem("token", body.data.access_token);
    window.location.href = "chat.html";
  } catch (error) {
    console.log(error);
    errorBox.textContent =
      "Can't reach the backend. Is it running on " + baseURL + "?";
  }
});
