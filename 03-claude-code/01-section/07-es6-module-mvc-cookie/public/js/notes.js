// ===== Notes page: list, create, edit and delete my notes (AJAX) =====

const API_URL = "/api/notes";

// Id of the note we are editing (null = the form creates a new one)
let editingId = null;

// Run when the HTML is fully parsed
window.addEventListener("DOMContentLoaded", function () {
  document.getElementById("notes-form").addEventListener("submit", saveNote);
  document.getElementById("notes-cancel").addEventListener("click", stopEditing);

  loadNotes();
});

// ===== Talking to the API =====

// Send a request and return the JSON answer.
// The browser sends the login cookie automatically.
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

  // 400 / 401 / 404 errors: the server sends { error: "..." }
  if (!response.ok) throw new Error(data.error);

  return data;
}

// GET: show all my notes
async function loadNotes() {
  const listBox = document.getElementById("notes-list");

  try {
    const notes = await callApi(API_URL);

    if (notes.length === 0) {
      listBox.textContent = "No notes yet. Add your first one!";
      return;
    }

    listBox.replaceChildren(...notes.map(createRow));
  } catch (error) {
    listBox.textContent = error.message;
  }
}

// POST creates a new note, PUT changes the one we are editing
async function saveNote(event) {
  // Stop the browser from submitting the form the normal way (page reload)
  event.preventDefault();

  const form = event.target;
  const button = form.querySelector("button");

  // { text: "Buy coffee" }
  const body = Object.fromEntries(new FormData(form));

  button.disabled = true;

  try {
    if (editingId) {
      await callApi(`${API_URL}/${editingId}`, "PUT", body);
    } else {
      await callApi(API_URL, "POST", body);
    }

    showStatus("✅ Saved");
    stopEditing();
    await loadNotes();
  } catch (error) {
    showStatus(error.message, true);
  } finally {
    // Runs on success and on error
    button.disabled = false;
  }
}

async function deleteNote(id) {
  try {
    await callApi(`${API_URL}/${id}`, "DELETE");

    showStatus("🗑️ Deleted");
    // The note in the form no longer exists
    if (editingId === id) stopEditing();
    await loadNotes();
  } catch (error) {
    showStatus(error.message, true);
  }
}

// ===== Changing the page =====

// One note -> one row with its buttons
function createRow(note) {
  const row = document.createElement("div");
  row.className = "note";
  row.innerHTML = `
    <span class="note-text"></span>
    <button type="button" class="edit-btn">Edit</button>
    <button type="button" class="delete-btn">Delete</button>
  `;

  // The text was typed by a user, so use textContent, not innerHTML
  row.querySelector(".note-text").textContent = note.text;

  row.querySelector(".edit-btn").addEventListener("click", function () {
    startEditing(note);
  });
  row.querySelector(".delete-btn").addEventListener("click", function () {
    deleteNote(note.id);
  });

  return row;
}

// Put the note into the form
function startEditing(note) {
  const input = document.getElementById("notes-form").elements.text;

  editingId = note.id;
  showStatus(""); // remove the old message
  input.value = note.text;
  input.focus();

  document.getElementById("notes-form-title").textContent = "Edit note";
  document.getElementById("notes-cancel").hidden = false;
}

// Back to an empty "New note" form
function stopEditing() {
  editingId = null;
  document.getElementById("notes-form").reset();
  document.getElementById("notes-form-title").textContent = "New note";
  document.getElementById("notes-cancel").hidden = true;
}

function showStatus(text, isError = false) {
  const statusBox = document.getElementById("notes-status");
  statusBox.textContent = text;
  // Add the "error" class (red text) only for errors
  statusBox.classList.toggle("error", isError);
}
