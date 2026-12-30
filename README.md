# Quote Generator

A random quote generator with categories, favorites, history, text-to-speech, and a quote of the day — built with vanilla HTML, CSS, and JavaScript. Quotes come from the DummyJSON API, with local fallbacks so it still works offline. A learning project from my web development practice series.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)




## Features

- Random quotes fetched from the [DummyJSON](https://dummyjson.com) quotes API
- Category browsing with built-in local quotes per category
- Offline fallback: if the fetch fails, local quotes are shown instead
- Retry logic so consecutive quotes don't repeat
- Save favorites and view recent-quote history (stored in `localStorage`)
- Quote of the day, kept stable for the whole day
- Listen to a quote with text-to-speech (Web Speech API)
- Copy to clipboard and share via the Web Share API
- Search within saved/recent quotes
- Keyboard shortcuts and a dark/light theme toggle

## Tech Stack

- HTML5
- CSS3
- Vanilla JavaScript (Fetch API, Web Speech API, Clipboard/Share APIs)
- DummyJSON quotes API (no API key required)

## How to Run

```bash
git clone https://github.com/AyyazMunawar/Quote_Generator.git
cd Quote_Generator
```

Then open `index.html` in your browser. An internet connection is needed for live API quotes; without one, the built-in fallback quotes are used.

## Project Structure

```
Quote_Generator/
├── index.html   # App markup: quote card, favorites, history
├── style.css    # Styling and themes
└── script.js    # Fetching, categories, favorites/history, TTS, shortcuts
```

## What I Learned

- Fetching JSON from a public API with `async/await` and handling failures gracefully
- Designing an offline fallback so the app never shows a blank state
- Persisting favorites, history, theme, and a daily quote in `localStorage` — and guarding against corrupted stored data
- Using browser APIs: speech synthesis, clipboard, and native sharing
- Adding keyboard shortcuts without hijacking browser shortcuts like Ctrl+C

## Future Improvements

- More quotes per category, fetched from the API instead of only local ones
- Fetch timeout handling for slow connections
- Quote images / share cards

## Author

**Ayyaz Munawar** — BSIT student learning web development
GitHub: [@AyyazMunawar](https://github.com/AyyazMunawar)

## License

This project is open source and available under the [MIT License](https://opensource.org/licenses/MIT).
