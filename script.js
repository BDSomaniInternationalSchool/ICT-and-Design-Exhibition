// BD TechStudio Exhibition Website
// Google Sheets connection + game visits + feedback

const GOOGLE_SHEETS_URL =
  "https://script.google.com/a/macros/bdsint.org/s/AKfycbyUX7-Ka3qKUuOcLzuSXbh4zRRr5D1vNdwMMhZE9XacVei0rgVD9Yb8jefj60vK-MoF/exec";

const zoneData = {
  blockyard: {
    label: "ZONE 01",
    title: "Blockyard",
    description: "Explore hands-on technology and interactive experiences.",
    activities: [
      "Makey Makey Showcase",
      "micro:bit Showcase",
      "Maze Game",
      "Musical Piano"
    ]
  },

  portico: {
    label: "ZONE 02",
    title: "Portico",
    description: "Play student-created games powered by creative coding.",
    activities: [
      "Whack-a-Mole Arcade",
      "Feed the Fish",
      "Space Star Collector",
      "Balloon Pop Challenge",
      "Waste Sorting Challenge",
      "Car Huddle Maze",
      "Help the Bee",
      "Musical Piano",
      "Fruit Collector"
    ]
  },

  "reception-a": {
    label: "ZONE 03",
    title: "Reception A",
    description: "Discover language, global learning and interactive technology.",
    activities: [
      "Translator Adventure",
      "Around the World",
      "Language Quest",
      "Tilt the Maze",
      "Rock, Paper, Scissors"
    ]
  },

  "reception-b": {
    label: "ZONE 04",
    title: "Reception B",
    description: "Explore face-sensing and movement-based experiences.",
    activities: [
      "Tilt Your Head to Answer",
      "Face Filters",
      "Color the Shape",
      "Shake to Win"
    ]
  }
};


// ----------------------------------
// SCREEN NAVIGATION
// ----------------------------------

function hideScreens() {
  document.querySelectorAll(".screen").forEach(function (screen) {
    screen.classList.add("hidden");
  });
}

window.addEventListener("load", function () {
  setTimeout(function () {
    const loader = document.getElementById("loader");
    const welcomeScreen = document.getElementById("welcome-screen");

    if (loader) {
      loader.classList.add("hidden");
    }

    if (welcomeScreen) {
      welcomeScreen.classList.remove("hidden");
    }
  }, 4000);
});

function beginJourney() {
  hideScreens();
  document.getElementById("registration-screen").classList.remove("hidden");
}


// ----------------------------------
// STUDENT REGISTRATION
// ----------------------------------

document.getElementById("student-form").addEventListener("submit", function (event) {
  event.preventDefault();

  const studentName = document.getElementById("student-name").value.trim();

  const selectedSection = document.querySelector(
    'input[name="section"]:checked'
  );

  if (!studentName || !selectedSection) {
    alert("Please enter your name and select your class.");
    return;
  }

  localStorage.setItem("studentName", studentName);
  localStorage.setItem("studentSection", selectedSection.value);

  // Start a fresh list for this registration
  localStorage.setItem(getVisitedStorageKey(), JSON.stringify([]));

  hideScreens();
  document.getElementById("zones-screen").classList.remove("hidden");
});


// ----------------------------------
// VISITED GAMES STORAGE
// ----------------------------------

function getVisitedStorageKey() {
  const studentName = (localStorage.getItem("studentName") || "")
    .trim()
    .toLowerCase();

  const section = localStorage.getItem("studentSection") || "";

  return "bdtechstudio_visited_" + studentName + "_" + section;
}

function getVisitedActivities() {
  try {
    return JSON.parse(
      localStorage.getItem(getVisitedStorageKey()) || "[]"
    );
  } catch (error) {
    return [];
  }
}


// ----------------------------------
// SHOW ZONE ACTIVITIES
// ----------------------------------

function showZone(zoneName) {
  const zone = zoneData[zoneName];

  if (!zone) {
    return;
  }

  hideScreens();

  document.getElementById("zone-detail-screen").classList.remove("hidden");

  document.getElementById("detail-zone-label").textContent = zone.label;
  document.getElementById("detail-zone-title").textContent = zone.title;
  document.getElementById("detail-zone-description").textContent =
    zone.description;

  document.getElementById("activity-count").textContent =
    zone.activities.length + " EXPERIENCES";

  const activitiesList = document.getElementById("activities-list");

  activitiesList.innerHTML = "";

  const visitedActivities = getVisitedActivities();

  zone.activities.forEach(function (activity, index) {
    const activityKey = zoneName + ":" + activity;

    const isVisited = visitedActivities.includes(activityKey);

    const card = document.createElement("article");
    card.className = "activity-card";

    const number = document.createElement("span");
    number.className = "activity-number";
    number.textContent = String(index + 1).padStart(2, "0");

    const title = document.createElement("h4");
    title.textContent = activity;

    const button = document.createElement("button");

    button.className =
      "visited-button" + (isVisited ? " visited" : "");

    button.type = "button";
    button.dataset.zone = zoneName;
    button.dataset.activity = activity;

    button.textContent = isVisited
      ? "✓ Visited"
      : "I Visited This!";

    button.disabled = isVisited;

    button.addEventListener("click", function () {
      markVisited(button);
    });

    card.append(number, title, button);

    activitiesList.appendChild(card);
  });
}


// ----------------------------------
// BACK TO ZONES
// ----------------------------------

function backToZones() {
  hideScreens();
  document.getElementById("zones-screen").classList.remove("hidden");
}


// ----------------------------------
// MARK GAME AS VISITED
// ----------------------------------

function markVisited(button) {
  const visitedActivities = getVisitedActivities();

  const activityKey =
    button.dataset.zone + ":" + button.dataset.activity;

  if (!visitedActivities.includes(activityKey)) {
    visitedActivities.push(activityKey);
  }

  localStorage.setItem(
    getVisitedStorageKey(),
    JSON.stringify(visitedActivities)
  );

  button.textContent = "✓ Visited";
  button.classList.add("visited");
  button.disabled = true;
}


// ----------------------------------
// OPEN FEEDBACK SCREEN
// ----------------------------------

function openFeedback() {
  hideScreens();
  document.getElementById("feedback-screen").classList.remove("hidden");
}


// ----------------------------------
// FEEDBACK WORD COUNT
// ----------------------------------

const commentField = document.getElementById("feedback-comment");

const wordCountElement = document.getElementById("word-count");

function countWords(value) {
  const trimmed = value.trim();

  return trimmed ? trimmed.split(/\s+/).length : 0;
}

commentField.addEventListener("input", function () {
  const count = countWords(commentField.value);

  wordCountElement.textContent = count;

  wordCountElement.classList.toggle(
    "over-limit",
    count > 150
  );
});


// ----------------------------------
// SUBMIT FEEDBACK TO GOOGLE SHEETS
// ----------------------------------

document.getElementById("feedback-form").addEventListener("submit", async function (event) {
  event.preventDefault();

  const rating = document.getElementById("feedback-rating").value;

  const comment = commentField.value.trim();

  const wordCount = countWords(comment);

  if (!rating) {
    alert("Please select a rating.");
    return;
  }

  if (wordCount > 150) {
    alert("Please keep your feedback within 150 words.");
    commentField.focus();
    return;
  }

  const feedback = {
    studentName: localStorage.getItem("studentName") || "",

    studentSection: localStorage.getItem("studentSection") || "",

    gamesVisited: getVisitedActivities(),

    rating: Number(rating),

    feedbackMessage: comment,

    submittedAt: new Date().toISOString()
  };


  // Save a backup in this browser
  try {
    const allFeedback = JSON.parse(
      localStorage.getItem("bdtechstudio_feedback") || "[]"
    );

    allFeedback.push(feedback);

    localStorage.setItem(
      "bdtechstudio_feedback",
      JSON.stringify(allFeedback)
    );
  } catch (error) {
    console.warn("Could not save local feedback backup:", error);
  }


  // Send feedback to Google Sheets
  try {
    await fetch(GOOGLE_SHEETS_URL, {
      method: "POST",

      mode: "no-cors",

      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },

      body: JSON.stringify(feedback)
    });

  } catch (error) {
    console.error("Could not send feedback to Google Sheets:", error);

    alert(
      "Your feedback was saved on this device, but could not be sent to Google Sheets. Please inform the teacher."
    );
  }


  // Show thank-you screen
  hideScreens();

  document.getElementById("thankyou-screen").classList.remove("hidden");
});