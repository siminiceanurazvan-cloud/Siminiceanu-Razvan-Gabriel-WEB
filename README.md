# Portofoliu Web Dinamic - Proiect de Semestru

Acest proiect reprezintă o aplicație web de tip portofoliu personal, dezvoltată nativ în ecosistemul Frontend (HTML, CSS, JavaScript). Aplicația consumă în mod dinamic date din exterior prin intermediul **GitHub API v3** și implementează o arhitectură curată, bazată pe separarea completă a responsabilităților (*Separation of Concerns*).

## 🚀 Tehnologii Utilizate

* **HTML5** – Pentru structura semantică a documentului web.
* **CSS3 Standard (Native)** – Pentru centralizarea completă a designului, ierarhiei tipografice (dimensiuni text, culori) și animațiilor customizate.
* **Tailwind CSS (via CDN)** – Utilizat exclusiv la nivel macro pentru structura de tip Grid și așezarea elementelor în pagină (Layout Responsiv).
* **JavaScript (Vanilla ES6+)** – Pentru manipularea DOM-ului, gestionarea stărilor asincrone (`async/await`), filtrarea și sortarea datelor în timp real.
* **GitHub API** – Sursa dinamică de date pentru extragerea repository-urilor publice.

---

## 🛠️ Caracteristici și Funcționalități Implementate

### 1. Persistență și Garanția Datelor (Fallback Local)
* Sistemul interoghează API-ul public GitHub pentru a prelua proiectele live.
* În cazul în care contul de utilizator are mai puțin de 5 proiecte publice, aplicația încarcă automat un set de date dintr-un fișier local de rezervă (`fallback-projects.json`) și le îmbină utilizând *spread operator* în JavaScript.
* Dacă rețeaua pică sau API-ul returnează o eroare, aplicația trece automat în modul *Offline Fallback*, afișând exclusiv datele din JSON și o notificare prietenoasă în interfață, asigurând o experiență de utilizare continuă (UX excelent).

### 2. Filtrare și Sortare Avansată (Cerințe Medii)
* **Excluderea Fork-urilor:** Din lista de proiecte sunt eliminate automat repository-urile care nu sunt creație proprie (`repo.fork === false`).
* **Sortare Cronologică:** Proiectele sunt sortate nativ descrescător în funcție de ultima actualizare (`updated_at`), aducând în prim-plan cele mai recente activități.
* **Filtrare în timp real:** S-a implementat o bară de căutare dinamică (evenimentul `input`) care filtrează instantaneu cardurile afișate, căutând potriviri atât în **numele proiectului**, cât și în **limbajul de programare**.

### 3. Paginare Progresivă: Sistemul Load More / Show Less (Cerință Nota 10)
* Pentru optimizarea performanței de randare și un UX curat, proiectele sunt afișate în tranșe de maximum 6 pe pagină (`PROJECTS_PER_PAGE = 6`).
* Dacă numărul total de proiecte depășește limita setată, se activează dinamic butonul **„Încarcă mai multe proiecte”**.
* Când toate proiectele au fost încărcate pe ecran, butonul își schimbă inteligent textul și comportamentul în **„Arată mai puține”**. La click, grid-ul revine la starea inițială (primele 6 carduri), executând un scroll lin (`scrollIntoView`) înapoi la secțiunea de portofoliu.

### 4. Stare de Încărcare (Loading State)
* Până când datele asincrone sunt complet descărcate și procesate, pe ecran este afișat un spinner animat realizat exclusiv în CSS prin directive `@keyframes spin` (rotație continuă la 360°), ascuns dinamic în blocul `finally` din structura `try/catch`.

## 📂 Structura Proiectului

```text
├── index.html               # Structura semantică a paginii web
├── style.css                # Centralizarea designului, tipografiei și animațiilor
├── script.js                # Logica aplicației, apelurile API și manipularea DOM
└── fallback-projects.json   # Baza de date locală de rezervă (JSON)