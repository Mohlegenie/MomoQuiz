/* -------------------------------
     VARIABLES GLOBALES
--------------------------------*/
let questions = [];
let currentIndex = 0;
let score = 0;
let timerInterval;
let timeLeft = 0;
let selectedCategory = "";
let examMode = false;

/* -------------------------------
     NAVIGATION ENTRE PAGES
--------------------------------*/
function goTo(page) {
    document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
    document.getElementById(page).classList.add("active");

    if (page === "history") renderHistory();
}

/* -------------------------------
     GESTION DU THEME (DARK MODE)
--------------------------------*/
if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
    document.body.classList.add("dark");
}

/* Toggle manuel possible : */
// document.body.classList.toggle("dark");

/* -------------------------------
     CHARGEMENT DES QUESTIONS JSON
--------------------------------*/
async function loadQuestions() {
    const url = `categories/${selectedCategory}.json`;

    try {
        const response = await fetch(url);
        const data = await response.json();

        // mélanger les questions
        questions = data.sort(() => Math.random() - 0.5);

    } catch (e) {
        alert("Erreur lors du chargement du quiz !");
        console.log(e);
    }
}

/* -------------------------------
         DÉBUT DU QUIZ
--------------------------------*/
document.querySelectorAll(".category-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        selectedCategory = btn.dataset.category;
    });
});

document.getElementById("startQuiz").addEventListener("click", async () => {
    if (!selectedCategory) {
        alert("Choisis une catégorie !");
        return;
    }

    examMode = document.getElementById("modeSelect").value === "exam";
    timeLeft = parseInt(document.getElementById("timerSelect").value);

    await loadQuestions();

    currentIndex = 0;
    score = 0;

    goTo("quiz");
    displayQuestion();
});

/* -------------------------------
        AFFICHER UNE QUESTION
--------------------------------*/
function displayQuestion() {
    clearInterval(timerInterval);

    const q = questions[currentIndex];
    document.getElementById("questionText").textContent = q.question;

    const answersDiv = document.getElementById("answers");
    answersDiv.innerHTML = "";

    q.options.forEach(option => {
        const btn = document.createElement("button");
        btn.textContent = option;
        btn.onclick = () => checkAnswer(option);
        answersDiv.appendChild(btn);
    });

    document.getElementById("nextQuestion").classList.add("hidden");

    if (timeLeft > 0) startTimer();
}

/* -------------------------------
        TIMER
--------------------------------*/
function startTimer() {
    let timer = document.getElementById("timer");
    let t = timeLeft;
    timer.textContent = t + "s";

    timerInterval = setInterval(() => {
        t--;
        timer.textContent = t + "s";

        if (t <= 0) {
            clearInterval(timerInterval);
            checkAnswer(null);
        }
    }, 1000);
}

/* -------------------------------
       VERIFIER LA RÉPONSE
--------------------------------*/
function checkAnswer(answer) {
    clearInterval(timerInterval);

    const q = questions[currentIndex];
    const buttons = document.querySelectorAll("#answers button");

    buttons.forEach(btn => {
        if (btn.textContent === q.answer) {
            btn.classList.add("correct");
        } else if (btn.textContent === answer) {
            btn.classList.add("wrong");
        }
        btn.disabled = true;
    });

    if (answer === q.answer) score++;

    document.getElementById("nextQuestion").classList.remove("hidden");
}

/* -------------------------------
          QUESTION SUIVANTE
--------------------------------*/
document.getElementById("nextQuestion").addEventListener("click", () => {
    currentIndex++;

    if (currentIndex >= questions.length || (examMode && currentIndex >= 20)) {
        endQuiz();
    } else {
        displayQuestion();
    }
});

/* -------------------------------
           FIN DU QUIZ
--------------------------------*/
function endQuiz() {
    saveHistory(score);

    document.getElementById("scoreText").textContent =
        `Tu as obtenu ${score} / ${examMode ? 20 : questions.length}`;

    goTo("result");
}

/* -------------------------------
      SAUVEGARDE HISTORIQUE
--------------------------------*/
function saveHistory(result) {
    let history = JSON.parse(localStorage.getItem("history") || "[]");

    history.push({
        score: result,
        category: selectedCategory,
        date: new Date().toLocaleString()
    });

    localStorage.setItem("history", JSON.stringify(history));
}

/* -------------------------------
      AFFICHER HISTORIQUE
--------------------------------*/
function renderHistory() {
    let history = JSON.parse(localStorage.getItem("history") || "[]");

    let scores = history.map(h => h.score);
    let dates = history.map(h => h.date);

    const ctx = document.getElementById("historyChart");

    new Chart(ctx, {
        type: "line",
        data: {
            labels: dates,
            datasets: [{
                label: "Scores",
                data: scores,
                borderWidth: 2
            }]
        }
    });
}

/* -------------------------------
    EFFACER L’HISTORIQUE
--------------------------------*/
function clearHistory() {
    localStorage.removeItem("history");
    renderHistory();
}

/* -------------------------------
        INSTALLATION PWA
--------------------------------*/
let deferredPrompt;

window.addEventListener("beforeinstallprompt", e => {
    e.preventDefault();
    deferredPrompt = e;
});

function installPWA() {
    if (deferredPrompt) {
        deferredPrompt.prompt();
    } else {
        alert("Déjà installée ou non disponible.");
    }
}
