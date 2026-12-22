# Test accounts for the Socket Chat page

Both accounts already exist, their email is confirmed, and they are friends,
so they can chat with each other and share these groups:
"Test Group", "Postman Group", "Browser Test Group".

| User     | Email                   | Password   |
|----------|-------------------------|------------|
| Test PmA | test_pm_a@example.com   | Bb@12345   |
| Test PmB | test_pm_b@example.com   | Aa@12345   |

(Test PmA's password was changed by the "Reset Password" request in Postman.)

## How to try it

1. Run the backend on port 3000.
2. Open `Socket_Chat_App/index.html` with Live Server (port 5500).
3. Log in as Test PmA in a normal window and as Test PmB in an Incognito window
   (the login is saved per browser, so 2 normal tabs would share one login),
   or use `http://localhost:5500` for one and `http://127.0.0.1:5500` for the other.
4. Click the friend or a group and chat.
