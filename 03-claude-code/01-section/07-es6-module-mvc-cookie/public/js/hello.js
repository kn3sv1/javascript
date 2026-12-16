// ===== Hello page: list, create, edit and delete greetings (AJAX) =====

const API_URL = "/api/hello";

// Id of the greeting we are editing (null = the form creates a new one)
let editingId = null;

// Run when the HTML is fully parsed
window.addEventListener("DOMContentLoaded", function () {
  document.getElementById("hello-form").addEventListener("submit", saveGreeting);
  document.getElementById("hello-cancel").addEventListener("click", stopEditing);
  document.getElementById("hello-filter").addEventListener("change", loadGreetings);

  loadGreetings();
});

// ===== Talking to the API =====

// Send a request and return the JSON answer.
// Throws an Error with a message for the user if something went wrong
async function callApi(url, method = "GET", body) {
  const options = { method };
  if (body) {
    options.headers = { "Content-Type": "application/json" };
    options.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(url, options);
  } catch (error) {
    // Network error or server down
    throw new Error("Could not connect to the server.");
  }

  const data = await response.json();

  // 400 / 404 errors: the server sends { error: "..." }
  if (!response.ok) throw new Error(data.error);

  return data;
}

// GET: show all greetings, or only one language
async function loadGreetings() {
  const listBox = document.getElementById("hello-list");
  const language = document.getElementById("hello-filter").value;

  try {
    const url = language ? `${API_URL}?language=${language}` : API_URL;
    const greetings = await callApi(url);

    if (greetings.length === 0) {
      listBox.textContent = "No greetings found.";
      return;
    }

    listBox.replaceChildren(...greetings.map(createRow));
  } catch (error) {
    listBox.textContent = error.message;
  }
}

// POST creates a new greeting, PUT replaces the one we are editing
async function saveGreeting(event) {
  // Stop the browser from submitting the form the normal way (page reload)
  event.preventDefault();

  const form = event.target;
  const button = form.querySelector("button");

  // { name: "Angie", language: "en" }
  const body = Object.fromEntries(new FormData(form));

  button.disabled = true;

  try {
    const greeting = editingId
      ? await callApi(`${API_URL}/${editingId}`, "PUT", body)
      : await callApi(API_URL, "POST", body);

    showStatus(`✅ Saved: ${greeting.message}`);
    stopEditing();
    await loadGreetings();
  } catch (error) {
    showStatus(error.message, true);
  } finally {
    // Runs on success and on error
    button.disabled = false;
  }
}

async function deleteGreeting(id) {
  try {
    const data = await callApi(`${API_URL}/${id}`, "DELETE");

    showStatus(`🗑️ Deleted: ${data.greeting.message}`);
    // The greeting in the form no longer exists
    if (editingId === id) stopEditing();
    await loadGreetings();
  } catch (error) {
    showStatus(error.message, true);
  }
}

// ===== Changing the page =====

// One greeting -> one row with its buttons
function createRow(greeting) {
  const row = document.createElement("div");
  row.className = "greeting";
  row.innerHTML = `
    <span class="greeting-message"></span>
    <button type="button" class="edit-btn">Edit</button>
    <button type="button" class="delete-btn">Delete</button>
  `;

  // The name was typed by a user, so use textContent:
  // with innerHTML any HTML tags inside the name would run on our page
  row.querySelector(".greeting-message").textContent = greeting.message;

  row.querySelector(".edit-btn").addEventListener("click", function () {
    startEditing(greeting);
  });
  row.querySelector(".delete-btn").addEventListener("click", function () {
    deleteGreeting(greeting.id);
  });

  return row;
}

// Put the greeting into the form
function startEditing(greeting) {
  const form = document.getElementById("hello-form");

  editingId = greeting.id;
  showStatus(""); // remove the old message
  // form.elements.name, because form.name is the name of the form itself
  form.elements.name.value = greeting.name;
  form.elements.language.value = greeting.language;
  form.elements.name.focus();

  document.getElementById("hello-form-title").textContent = "Edit greeting";
  document.getElementById("hello-cancel").hidden = false;
}

// Back to an empty "New greeting" form
function stopEditing() {
  editingId = null;
  document.getElementById("hello-form").reset();
  document.getElementById("hello-form-title").textContent = "New greeting";
  document.getElementById("hello-cancel").hidden = true;
}

function showStatus(text, isError = false) {
  const statusBox = document.getElementById("hello-status");
  statusBox.textContent = text;
  // Add the "error" class (red text) only for errors
  statusBox.classList.toggle("error", isError);
}
