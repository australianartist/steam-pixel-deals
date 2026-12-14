# Steam Pixel Deals — KEY//DELTA

A retro pixel-art terminal for hunting Steam Store & key-market game deals. Static HTML/CSS/JS front end with a tiny Python launcher.

## Run it

**Windows (one-click):** double-click `launch.bat` — starts a local server on `http://localhost:8765/index.html`, opens your browser, and shuts the server down when you press **Enter**.

**Manual:**
```bash
python run.py
```
or just open `index.html` directly in any browser.

## Features

- Combined index of Steam Store + key distributors (Fanatical, GreenManGaming, Humble, Gamesplanet, GameBillet, and more)
- Filter by price ceiling, discount, review score, DRM, and major releases
- Sort by value index, discount %, price, rating, Metacritic, date, or title
- Multi-store price comparison and a saved watchlist
- Multi-currency display (USD, EUR, GBP, PLN, UAH, RUB, BRL)
- Pixel-art sprites, matrix background, and optional UI sound effects

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Main page markup |
| `styles.css` | Pixel/terminal styling |
| `app.js` | Deal fetching, filtering, watchlist logic |
| `sprites.js` | Pixel-art sprite data |
| `run.py` | Local static server + browser launcher |
| `launch.bat` | Windows one-click start/stop launcher |

## Data source

Deal data is fetched live from public game-price APIs over HTTPS (internet connection required for live deals).
