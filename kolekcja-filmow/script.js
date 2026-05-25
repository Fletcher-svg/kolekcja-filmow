// pobieranie filmów z local
let movies = JSON.parse(localStorage.getItem('movies'))
 || [];

let currentEditId = null;
let currentMovieId = null;

// elementy formularza i UI
const movieForm = document.getElementById('formularz-filmu');
const movieList = document.getElementById('lista-filmow');
const emptyMessage = document.getElementById('komunikat-pusty');
const submitButton = document.getElementById('przycisk-wyslij');
const cancelButton = document.getElementById('przycisk-anuluj');
const formTitle = document.getElementById('tytul-formularza');
const searchInput = document.getElementById('wyszukiwanie');
const sortSelect = document.getElementById('sortuj-wg');
const star = document.querySelectorAll('.gwiazdka');
const ratingInput = document.getElementById('ocena');
const commentsModal = document.getElementById('modal-komentarzy');
const commentMovieTitle = document.getElementById('tytul-filmu-komentarze');
const commentList = document.getElementById('lista-komentarzy');

const addComButton = document.getElementById('przycisk-dodaj-komentarz');
const comAuthorInput = document.getElementById('autor-komentarza');
const commentTextInput = document.getElementById('tresc-komentarza');

// a11y dla osób niedowidzących
const body = document.body;

const contrastButton = document.getElementById('przycisk-kontrast');
const decreaseFontButton = document.getElementById('przycisk-czcionka-mniej');
const increaseFontButton = document.getElementById('przycisk-czcionka-wiecej');

const MAX_FONT_SCALE = 1.4;
const MIN_FONT_SCALE = 0.8;
const FONT_STEP = 0.1;

// zmina wysokiego kontrastu
const toggleContrast = () => {

    body.classList.toggle('wysoki-kontrast');

    if (contrastButton) {
        contrastButton.classList.toggle('aktywny-a11y', body.classList.contains('wysoki-kontrast'));
    }

    localStorage.setItem('a11y-contrast', body.classList.contains('wysoki-contrast') ? 'true' : 'false');
};

// zmiana rozmiaru czcionki
const updateFontSize = (step) => {

    let currentScale = parseFloat(localStorage.getItem('a11y-font-scale')) || 1.0;

    const newScale = Math.min(MAX_FONT_SCALE, Math.max(MIN_FONT_SCALE, currentScale + step));

    body.style.fontSize = `${newScale * 100}%`;

    localStorage.setItem('a11y-font-scale', newScale.toFixed(1));
};

// Wczytanie ustawień a11y po starcie strony
const loadA11yPreferences = () => {

    const contrastEnabled = localStorage.getItem('a11y-contrast') === 'true';
    if (contrastEnabled) {
        body.classList.add('wysoki-kontrast');

        if (contrastButton) contrastButton.classList.add('aktywny-a11y');
    }
    
    const fontScale = localStorage.getItem('a11y-font-scale');

    if (fontScale) {
        body.style.fontSize = `${parseFloat(fontScale) * 100}%`;
    }
};

loadA11yPreferences();


// Eventy =
if (contrastButton) contrastButton.addEventListener('click', toggleContrast);
if (increaseFontButton) increaseFontButton.addEventListener('click', () => updateFontSize(FONT_STEP));
if (decreaseFontButton) decreaseFontButton.addEventListener('click', () => updateFontSize(-FONT_STEP));


// Obsługa okienka =
const openComments = (id) => {

    const movie = movies.find(m => m.id === id);

    if (!movie) return;

    currentMovieId = id;

    commentMovieTitle.textContent = `Komentarze dla filmu: ${movie.title}`;

    if (!movie.comments) movie.comments = [];

    renderComments();

    commentsModal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
};

// clouse okna 
const closeComments = () => {
    commentsModal.style.display = 'none';
    document.body.style.overflow = 'auto';
    currentMovieId = null;
    comAuthorInput.value = '';
    commentTextInput.value = '';
};

// nowy komentarz 
const addComment = () => {
    if (!currentMovieId) return;

    const author = comAuthorInput.value.trim();
    const text = commentTextInput.value.trim();

    if (!author || !text)
         {
        alert('Proszę wypełnić wszystkie pola komentarza.');
        return;
    }

    const movie = movies.find(m => m.id === currentMovieId);

    if (!movie) return;

    const newComment = 
    {
        id: Date.now(),
        author: author,
        text: text,
        date: new Date().toLocaleString('pl-PL'),
    };

    // nowy na poczntek
    movie.comments.unshift(newComment);
    saveMovies();
    renderComments();

    comAuthorInput.value = '';
    commentTextInput.value = '';
};

// komentaz w oknie 
const renderComments = () => {

    if (!currentMovieId) return;

    const movie = movies.find(m => m.id === currentMovieId);
    if (!movie || !movie.comments || movie.comments.length === 0) {

        commentList.innerHTML = '<p class="komunikat-pusty">Brak komentarzy. Bądź pierwszy!</p>';
        return;
    }



    commentList.innerHTML = movie.comments.map(comment => `
        <div class="komentarz">
            <div class="naglowek-komentarza">
                <span class="autor-komentarza">${comment.author}</span>
                <span class="data-komentarza">${comment.date}</span>
            </div>
            <div class="tresc-komentarza">${comment.text}</div>
        </div>
    `).join('');
};


// walidacja
if (movieForm && movieList)
    {

    // gwizdka 
    const highlightStars = (value) =>
         {
        star.forEach(s => {
            s.classList.toggle('aktywna', parseInt(s.dataset.value) <= value);
        });
    };

    const defaultPoster = () => 'brak';

    // reset 
    const resetForm = () => {
        movieForm.reset();

        ratingInput.value = 0;
        highlightStars(0);
        currentEditId = null;

        submitButton.textContent = 'Dodaj film';
        formTitle.textContent = 'Dodaj nowy film';
        cancelButton.style.display = 'none';
    };

    // zapis do local
    const saveMovies = () => {
        localStorage.setItem('movies', JSON.stringify(movies));
    };

    // sortowanie 
    const sortMovies = (list) => 
        {
        const criterion = sortSelect.value;
        // operator ...
        const sorted = [...list];


        // sortoeanie switch 
        switch (criterion) {
            case 'title-asc':
                return sorted.sort((a, b) => a.title.localeCompare(b.title));
            case 'title-desc':
                return sorted.sort((a, b) => b.title.localeCompare(a.title));
            case 'year-desc':
                return sorted.sort((a, b) => b.year - a.year);
            case 'year-asc':
                return sorted.sort((a, b) => a.year - b.year);
            case 'rating-desc':
                return sorted.sort((a, b) => b.rating - a.rating);
            case 'rating-asc':
                return sorted.sort((a, b) => a.rating - b.rating);
            default:
                return sorted.sort((a, b) => b.id - a.id); 
        }
    };

    //  creator gwizdek 
    const renderStars = (rating) => {
        let starsHtml = '';
        for (let i = 0; i < 5; i++) {
            starsHtml += `<span class="gwiazdka ${i < rating ? 'aktywna' : ''}">★</span>`;
        }
        return starsHtml;
    };

    // zmian filmusw 
    const editMovie = (id) => {

        const movie = movies.find(m => m.id === id);

        if (!movie) return;

        document.getElementById('tytul').value = movie.title;
        document.getElementById('rok').value = movie.year;
        document.getElementById('gatunek').value = movie.genre;
        document.getElementById('opis').value = movie.description || '';

        ratingInput.value = movie.rating;

        document.getElementById('plakat').value = movie.poster.includes('placeholder') ? '' : movie.poster;

        highlightStars(movie.rating);

        currentEditId = id;
        submitButton.textContent = 'Zapisz zmiany';
        formTitle.textContent = 'Edytuj film';
        cancelButton.style.display = 'block';

        document.getElementById('sekcja-formularza-filmu').scrollIntoView({ behavior: 'smooth' });
    };

    // usuwanie filmu z listy
    const deleteMovie = (id) => {
        if (!confirm('Czy na pewno chcesz usunąć ten film?')) return;
        
        movies = movies.filter(m => m.id !== id);
        saveMovies();
        renderMovies();

        if (currentEditId === id) resetForm();
    };

    // renderowanie 
    const renderMovies = (phrase = '') => {
        let filtered = movies;

        // filter po frazach 
        if (phrase) {
            filtered = movies.filter
            (movie => 
                movie.title.toLowerCase().includes(phrase.toLowerCase()) ||
                movie.genre.toLowerCase().includes(phrase.toLowerCase()) ||
                movie.year.toString().includes(phrase)
            );
        }

        filtered = sortMovies(filtered);

        // brak filmu
        if (filtered.length === 0)
             {
            movieList.innerHTML = `
                <div class="komunikat-pusty">
                    ${phrase ? 'Nie znaleziono wyników wyszukiwania.' : 'Dodaj swój pierwszy film!'}
                </div>`;
            return;
        }

        // kod dla karty 
        movieList.innerHTML = filtered.map
        (movie => `



            <div class="karta-filmu">
                <img src="${movie.poster}" alt="${movie.title}" class="plakat-filmu">
                <div class="info-filmu">
                    <h3 class="tytul-filmu">${movie.title}</h3>
                    <p class="rok-filmu">${movie.year} • ${movie.genre}</p>
                    <p class="opis-filmu">${movie.description || 'Brak opisu'}</p>
                    <div class="ocena-filmu">
                        ${renderStars(movie.rating)}
                        <span style="margin-left: 8px;">${movie.rating}/5</span>
                    </div>
                    <div class="akcje-filmu">
                        <button class="przycisk przycisk-edytuj" onclick="editMovie(${movie.id})">Edytuj</button>
                        <button class="przycisk przycisk-usun" onclick="deleteMovie(${movie.id})">Usuń</button>
                        <button class="przycisk przycisk-komentarze" onclick="openComments(${movie.id})">
                            Komentarze (${movie.comments?.length ?? 0})
                        </button>
                    </div>
                </div>
            </div>



        `).join('');
    };

    // gwiazdka click
    star.forEach(s => {
        s.addEventListener('click', () => {
            const value = parseInt(s.dataset.value);
            ratingInput.value = value;
            highlightStars(value);
        });
    });

    // close mokinko 

    document.querySelector('.zamknij-modal').addEventListener('click', closeComments);

    addComButton.addEventListener('click', addComment);
    
    commentsModal.addEventListener('click', (e) => {

        if (e.target === commentsModal) closeComments();
    });

    // wysylanie formularz 
    movieForm.addEventListener('submit', (e) => 
        {
        e.preventDefault();

        const title = document.getElementById('tytul').value.trim();
        const year = document.getElementById('rok').value;
        const genre = document.getElementById('gatunek').value;
        const description = document.getElementById('opis').value.trim();
        const rating = parseInt(ratingInput.value);
        const poster = document.getElementById('plakat').value.trim();

        if (!title || !year || !genre || rating === 0) {
            alert('Proszę wypełnić wszystkie wymagane pola i ustawić ocenę gwiazdkową.');
            return;
        }


        if (currentEditId !== null)
             {
            // zminny gatunku ...
            const index = movies.findIndex(m => m.id === currentEditId);

            if (index !== -1) {
                movies[index] = {
                    ...movies[index],

                    title, year, genre, description, rating,
                    poster: poster || defaultPoster(),
                };
            }
        } else {
            // dodawnie 


            movies.push({
                id: Date.now(),
                title, year, genre, description, rating,
                poster: poster || defaultPoster(),

                comments: [],
            });

            
        }

        resetForm();

        saveMovies();

        renderMovies();
    });

    cancelButton.addEventListener('click', resetForm);

    // lisener 
    searchInput.addEventListener('input', () => renderMovies(searchInput.value));

    sortSelect.addEventListener('change', () => renderMovies(searchInput.value));

    // dzilanie html dla onclick
    window.editMovie = editMovie;
    window.deleteMovie = deleteMovie;
    window.openComments = openComments;
    
    // lista
    renderMovies();
}