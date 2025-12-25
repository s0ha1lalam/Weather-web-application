# Weather App with Server-backed History

This project adds a simple Node/Express + SQLite backend to the original static weather app so searches are saved server-side and available across browser sessions.

## Requirements
- Node.js (v14+ recommended) and npm installed

## Install and run
1. Extract the project folder.
2. In terminal, `cd` into the project root (where `package.json` is).
3. Run `npm install` to install dependencies.
4. Run `npm start` to start the server.
5. Open `http://localhost:3000` in your browser.

The server serves the frontend and exposes these endpoints used by the client:
- `POST /api/history` — save a weather search (client sends full weather JSON)
- `GET /api/history` — returns recent saved searches
- `DELETE /api/history` — clears saved searches

Notes:
- The OpenWeatherMap API key is embedded in the client JS (`main.js`). You can swap it for your own key.
- Data is stored in `data/weather_history.db` (SQLite file).
- If you want remote deployment, consider using a hosted DB and securing the API key on the server instead of the client.
