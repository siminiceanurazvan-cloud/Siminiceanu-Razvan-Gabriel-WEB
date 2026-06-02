// CONFIGURAȚIE GLOBALĂ
const GITHUB_USERNAME = 'siminiceanurazvan-cloud'; 
const API_URL = `https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100`;

let allProjects = [];
let filteredProjects = [];
let displayedCount = 0;
const PROJECTS_PER_PAGE = 6; 

// Selectoare elemente din DOM
const grid = document.getElementById('portfolio-grid');
const loadingSpinner = document.getElementById('loading');
const errorMessageDiv = document.getElementById('error-message');
const searchInput = document.getElementById('searchInput');
const loadMoreBtn = document.getElementById('loadMoreBtn');

// 1. Punctul de pornire asincron al aplicației
async function fetchProjects() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error(`Eroare HTTP! Status: ${response.status}`);
        }
        const data = await response.json();
        await processAndInitializeData(data);
    } catch (error) {
        console.error("Eroare la preluarea datelor:", error);
        showFriendlyMessage("⚠️ Ups! Nu am putut încărca proiectele live din GitHub momentan. Afișez baza de date locală de rezervă.", "alert-error");
        await loadFallbackDataOnly();
    } finally {
        // Schimbarea stării se face exclusiv prin clase CSS
        loadingSpinner.classList.add('hidden');
    }
}

// 2. Filtrare excludere fork-uri, sortare și analiză prag date
async function processAndInitializeData(data) {
    let myOwnProjects = data.filter(repo => repo.fork === false);
    
    myOwnProjects.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
    allProjects = myOwnProjects;

    if (allProjects.length < 5) {
        showFriendlyMessage("💡 Notă: Deoarece contul de GitHub conține sub 5 proiecte, sistemul a integrat automat proiectele de rezervă din baza de date locală.", "alert-info");
        await loadAndMergeFallback();
    } else {
        filteredProjects = [...allProjects];
        renderProjectGrid();
    }
}

// 3. Fuziune date din JSON local
async function loadAndMergeFallback() {
    try {
        const fallbackResponse = await fetch('fallback-projects.json');
        if (fallbackResponse.ok) {
            const fallbackData = await fallbackResponse.json();
            allProjects = [...allProjects, ...fallbackData];
            allProjects.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
        }
    } catch (e) {
        console.error("Eroare la încărcarea fallback-ului:", e);
    } finally {
        filteredProjects = [...allProjects];
        renderProjectGrid();
    }
}

// 4. Încărcare exclusivă locală (Offline Fallback)
async function loadFallbackDataOnly() {
    try {
        const fallbackResponse = await fetch('fallback-projects.json');
        if (fallbackResponse.ok) {
            allProjects = await fallbackResponse.json();
            allProjects.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
            filteredProjects = [...allProjects];
            renderProjectGrid();
        }
    } catch (e) {
        // Clasa textului de eroare provine din style.css
        grid.innerHTML = '<p class="grid-critical-error">Eroare critică: Nu s-au putut încărca nici datele de rezervă.</p>';
    }
}

// 5. Randare progresivă prin sub-eșantionare
function renderProjectGrid() {
    if (displayedCount === 0) {
        grid.innerHTML = '';
    }
    
    const nextBatch = filteredProjects.slice(displayedCount, displayedCount + PROJECTS_PER_PAGE);
    
    if (filteredProjects.length === 0) {
        // Clasa textului de notificare provine din style.css
        grid.innerHTML = '<p class="grid-empty-message">Nu am găsit niciun proiect care să corespundă căutării.</p>';
        loadMoreBtn.classList.add('hidden');
        return;
    }

    nextBatch.forEach(repo => {
        const card = document.createElement('div');
        card.className = 'project-card';
        
        const projectDescription = repo.description ? repo.description : "Fără descriere disponibilă în repository-ul GitHub.";
        const projectLanguage = repo.language ? repo.language : "Documentație";
        
        card.innerHTML = `
            <div class="card-body">
                <h3 class="card-title" title="${repo.name}">
                    ${repo.name}
                </h3>
                <p class="repo-language">
                    <span class="repo-language-icon">💻</span> ${projectLanguage}
                </p>
                <p class="card-text">
                    ${projectDescription}
                </p>
            </div>
            <div>
                <div class="repo-stats">
                    <span>⭐ <span class="stat-value">${repo.stargazers_count}</span></span>
                    <span>🍴 <span class="stat-value">${repo.forks_count}</span></span>
                </div>
                <a href="${repo.html_url}" target="_blank" rel="noopener noreferrer" class="btn-code">
                    Vezi Codul Sursă
                </a>
            </div>
        `;
        grid.appendChild(card);
    });
    
    displayedCount += nextBatch.length;
    
    if (filteredProjects.length <= PROJECTS_PER_PAGE) {
        loadMoreBtn.classList.add('hidden');
    } else {
        loadMoreBtn.classList.remove('hidden');
        if (displayedCount < filteredProjects.length) {
            loadMoreBtn.textContent = 'Încarcă mai multe proiecte';
        } else {
            loadMoreBtn.textContent = 'Arată mai puține';
        }
    }
}

// 6. Căutare și filtrare în timp real
searchInput.addEventListener('input', (e) => {
    const keyword = e.target.value.toLowerCase().trim();
    
    filteredProjects = allProjects.filter(repo => {
        const matchesName = repo.name.toLowerCase().includes(keyword);
        const matchesLanguage = repo.language && repo.language.toLowerCase().includes(keyword);
        return matchesName || matchesLanguage;
    });
    
    displayedCount = 0;
    renderProjectGrid();
});

// 7. Controler eveniment click sistem Load More / Show Less + Scroll Fluid
loadMoreBtn.addEventListener('click', () => {
    if (loadMoreBtn.textContent === 'Arată mai puține') {
        displayedCount = 0;
        renderProjectGrid();
        document.getElementById('portfolio-grid').scrollIntoView({ behavior: 'smooth' });
    } else {
        renderProjectGrid();
    }
});

// Interfață Helper pentru injectare mesaje UI securizate de design extern
function showFriendlyMessage(text, typeClass) {
    errorMessageDiv.className = `alert-box ${typeClass}`; 
    errorMessageDiv.textContent = text;
}

window.addEventListener('DOMContentLoaded', fetchProjects);