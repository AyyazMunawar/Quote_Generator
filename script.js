const quoteText = document.getElementById('quote');
const authorName = document.querySelector('.author .name');
const quoteBtn = document.querySelector('.new-quote');
const soundBtn = document.querySelector('.sound');
const copyBtn = document.querySelector('.copy');
const favoriteBtn = document.querySelector('.favorite');
const shareBtn = document.querySelector('.share');
const themeToggle = document.querySelector('.theme-toggle');
const categorySelect = document.getElementById('category');
const copyStatus = document.querySelector('.copy-status');
const favoriteCount = document.querySelector('.favorite-count');
const librarySearch = document.getElementById('library-search');
const featureButtons = [soundBtn, copyBtn, favoriteBtn, shareBtn];

const fallbackQuotes = {
    motivation: [
        ['The secret of getting ahead is getting started.', 'Mark Twain'],
        ['Great things are done by a series of small things brought together.', 'Vincent van Gogh']
    ],
    life: [
        ['Life is what happens when you are busy making other plans.', 'John Lennon'],
        ['Not all those who wander are lost.', 'J. R. R. Tolkien']
    ],
    wisdom: [
        ['The only true wisdom is in knowing you know nothing.', 'Socrates'],
        ['Knowing yourself is the beginning of all wisdom.', 'Aristotle']
    ],
    success: [
        ['Success is the sum of small efforts, repeated day in and day out.', 'Robert Collier'],
        ['It always seems impossible until it is done.', 'Nelson Mandela']
    ]
};

let currentQuote = quoteText.innerText;
let favorites = JSON.parse(localStorage.getItem('favoriteQuotes') || '[]');
let history = JSON.parse(localStorage.getItem('quoteHistory') || '[]');

function setTheme(theme) {
    const isLight = theme === 'light';
    document.documentElement.dataset.theme = theme;
    themeToggle.setAttribute('aria-pressed', isLight);
    themeToggle.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
    themeToggle.innerHTML = `<i class="fas fa-${isLight ? 'moon' : 'sun'}"></i>`;
}

const savedTheme = localStorage.getItem('quoteTheme');
const preferredTheme = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
setTheme(savedTheme || preferredTheme);

function quoteKey(text, author) {
    return `${text} by ${author}`;
}

function updateFavoriteState() {
    const quote = quoteKey(quoteText.innerText, authorName.innerText);
    const isFavorite = favorites.includes(quote);
    favoriteBtn.classList.toggle('active', isFavorite);
    favoriteBtn.setAttribute('aria-pressed', isFavorite);
    favoriteBtn.setAttribute('aria-label', isFavorite ? 'Remove quote from favorites' : 'Add quote to favorites');
    favoriteBtn.innerHTML = `<i class="fa-${isFavorite ? 'solid' : 'regular'} fa-heart"></i>`;
    favoriteCount.innerText = favorites.length;
}

function displayQuote(quote) {
    const key = quoteKey(quote.text, quote.author);
    quoteText.classList.remove('quote-enter');
    void quoteText.offsetWidth;
    quoteText.innerText = quote.text;
    authorName.innerText = quote.author;
    quoteText.classList.add('quote-enter');
    currentQuote = quote.text;
    history = [key, ...history.filter(item => item !== key)].slice(0, 8);
    localStorage.setItem('quoteHistory', JSON.stringify(history));
    updateFavoriteState();
    renderLibrary('history-panel');
}

function setLoading(isLoading) {
    quoteBtn.disabled = isLoading;
    featureButtons.forEach(button => button.disabled = isLoading);
    quoteBtn.classList.toggle('loading', isLoading);
}

function fallbackQuote(category) {
    const collection = category === 'all' ? Object.values(fallbackQuotes).flat() : fallbackQuotes[category];
    const available = collection.filter(item => item[0] !== currentQuote);
    const source = available.length ? available : collection;
    const item = source[Math.floor(Math.random() * source.length)];
    return { text: item[0], author: item[1] };
}

async function fetchQuote(category) {
    if (category !== 'all') return fallbackQuote(category);
    for (let attempt = 0; attempt < 4; attempt += 1) {
        const response = await fetch('https://dummyjson.com/quotes/random');
        if (!response.ok) throw new Error('Unable to fetch a quote');
        const result = await response.json();
        if (result.quote !== currentQuote) return { text: result.quote, author: result.author };
    }
    return fallbackQuote(category);
}

async function randomQuote(saveAsDaily = false) {
    setLoading(true);
    copyStatus.innerText = '';
    try {
        const quote = await fetchQuote(categorySelect.value);
        displayQuote(quote);
        if (saveAsDaily) {
            localStorage.setItem('dailyQuote', JSON.stringify({ date: new Date().toDateString(), ...quote }));
        }
    } catch (error) {
        displayQuote(fallbackQuote(categorySelect.value));
        copyStatus.innerText = 'Using an offline quote.';
    } finally {
        setLoading(false);
    }
}

function renderLibrary(panelId) {
    const panel = document.getElementById(panelId);
    const list = panel.querySelector('.library-list');
    const items = panelId === 'favorites-panel' ? favorites : history;
    const query = librarySearch.value.trim().toLowerCase();
    const filteredItems = items.filter(item => item.toLowerCase().includes(query));
    list.innerHTML = '';
    if (!filteredItems.length) {
        const empty = document.createElement('li');
        empty.className = 'empty-library';
        empty.innerText = query ? 'No matching quotes found.' : panelId === 'favorites-panel' ? 'No saved quotes yet.' : 'Your recent quotes will appear here.';
        list.appendChild(empty);
        return;
    }
    filteredItems.forEach(item => {
        const index = items.indexOf(item);
        const entry = document.createElement('li');
        const text = document.createElement('span');
        const removeButton = document.createElement('button');
        text.innerText = item;
        removeButton.className = 'remove-library';
        removeButton.type = 'button';
        removeButton.innerHTML = '&times;';
        removeButton.setAttribute('aria-label', `Remove quote from ${panelId === 'favorites-panel' ? 'favorites' : 'history'}`);
        removeButton.addEventListener('click', () => removeLibraryItem(panelId, index));
        entry.append(text, removeButton);
        list.appendChild(entry);
    });
}

function removeLibraryItem(panelId, index) {
    if (panelId === 'favorites-panel') {
        favorites.splice(index, 1);
        localStorage.setItem('favoriteQuotes', JSON.stringify(favorites));
        updateFavoriteState();
    } else {
        history.splice(index, 1);
        localStorage.setItem('quoteHistory', JSON.stringify(history));
    }
    renderLibrary(panelId);
}

async function copyQuote() {
    const text = quoteKey(quoteText.innerText, authorName.innerText);
    try {
        if (!navigator.clipboard) throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(text);
    } catch (error) {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        textArea.remove();
    }
    copyBtn.innerHTML = '<i class="fas fa-check"></i>';
    copyBtn.setAttribute('aria-label', 'Quote copied');
    copyStatus.innerText = 'Copied!';
    setTimeout(() => {
        copyBtn.innerHTML = '<i class="fas fa-copy"></i>';
        copyBtn.setAttribute('aria-label', 'Copy quote');
        copyStatus.innerText = '';
    }, 1500);
}

soundBtn.addEventListener('click', () => {
    if ('speechSynthesis' in window && 'SpeechSynthesisUtterance' in window) {
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(new SpeechSynthesisUtterance(quoteKey(quoteText.innerText, authorName.innerText)));
    }
});
copyBtn.addEventListener('click', copyQuote);
shareBtn.addEventListener('click', async () => {
    const text = quoteKey(quoteText.innerText, authorName.innerText);
    try {
        if (!navigator.share) throw new Error('Share unavailable');
        await navigator.share({ title: 'Quote of the Day', text });
    } catch (error) {
        if (!navigator.share) await copyQuote();
    }
});
favoriteBtn.addEventListener('click', () => {
    const quote = quoteKey(quoteText.innerText, authorName.innerText);
    favorites = favorites.includes(quote) ? favorites.filter(item => item !== quote) : [quote, ...favorites];
    localStorage.setItem('favoriteQuotes', JSON.stringify(favorites));
    updateFavoriteState();
    renderLibrary('favorites-panel');
});
quoteBtn.addEventListener('click', () => randomQuote());
categorySelect.addEventListener('change', () => randomQuote());
themeToggle.addEventListener('click', () => {
    const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('quoteTheme', nextTheme);
});
document.querySelectorAll('.library-toggle').forEach(button => {
    button.addEventListener('click', () => {
        const panel = document.getElementById(button.dataset.target);
        const shouldOpen = panel.hidden;
        document.querySelectorAll('.library-panel').forEach(item => item.hidden = true);
        panel.hidden = !shouldOpen;
        if (shouldOpen) renderLibrary(button.dataset.target);
    });
});
document.querySelectorAll('.clear-library').forEach(button => {
    button.addEventListener('click', () => {
        const isFavorites = button.dataset.target === 'favorites-panel';
        const label = isFavorites ? 'favorites' : 'history';
        if (!confirm(`Clear all ${label}?`)) return;
        if (isFavorites) {
            favorites = [];
            localStorage.setItem('favoriteQuotes', '[]');
            updateFavoriteState();
        } else {
            history = [];
            localStorage.setItem('quoteHistory', '[]');
        }
        renderLibrary(button.dataset.target);
    });
});
librarySearch.addEventListener('input', () => {
    renderLibrary('favorites-panel');
    renderLibrary('history-panel');
});
document.addEventListener('keydown', event => {
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    const shortcuts = {
        n: () => !quoteBtn.disabled && randomQuote(),
        c: () => !copyBtn.disabled && copyQuote(),
        f: () => !favoriteBtn.disabled && favoriteBtn.click(),
        t: () => !themeToggle.disabled && themeToggle.click()
    };
    const action = shortcuts[event.key.toLowerCase()];
    if (action) {
        event.preventDefault();
        action();
    }
});

renderLibrary('favorites-panel');
renderLibrary('history-panel');
updateFavoriteState();
const dailyQuote = JSON.parse(localStorage.getItem('dailyQuote') || 'null');
if (dailyQuote && dailyQuote.date === new Date().toDateString()) {
    displayQuote(dailyQuote);
} else {
    randomQuote(true);
}
