# MC Server Manager App

This is the Expo React app for the Minecraft server manager UI.

## Quick start
1. `cd app`
2. `npm install`
3. `EXPO_PUBLIC_API_BASE_URL=http://localhost:8080`
4. `npx expo start`

## Notes
- The backend uses cookie-based auth (`au4ul4`).
- Tokens are bound to the login IP, so changing networks invalidates the session.
- Logs refresh every 2 seconds on the server detail screen.
