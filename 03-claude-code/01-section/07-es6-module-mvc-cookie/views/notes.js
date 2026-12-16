import { layout } from "./layout.js";

export function notesView(user) {
  const content = `
    <style>
      .notes-form {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-end;
        gap: 10px;
      }
      .notes-form input,
      .notes-form button {
        padding: 8px;
      }
      #notes-status {
        min-height: 1.5em;
        margin: 1rem 0;
      }
      #notes-status.error {
        color: red;
      }
      .note {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 0;
        border-bottom: 1px solid #ccc;
        max-width: 600px;
      }
      .note-text {
        flex: 1;
        overflow-wrap: anywhere;
      }
    </style>
    <script src="/js/notes.js" defer></script>

    <h1>My Notes</h1>

    <h2 id="notes-form-title">New note</h2>
    <form id="notes-form" class="notes-form">
      <label>
        Text<br />
        <input type="text" name="text" size="40" required />
      </label>
      <button type="submit">Save</button>
      <button type="button" id="notes-cancel" hidden>Cancel</button>
    </form>
    <div id="notes-status" role="status"></div>

    <h2>All my notes</h2>
    <div id="notes-list">Loading...</div>
  `;

  return layout({ title: "My Notes", content, user });
}
