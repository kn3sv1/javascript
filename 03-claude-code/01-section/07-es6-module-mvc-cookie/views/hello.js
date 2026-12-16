import { layout } from "./layout.js";

export function helloView(user) {
  const content = `
    <style>
      .hello-form {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-end;
        gap: 10px;
      }
      .hello-form input,
      .hello-form select,
      .hello-form button {
        padding: 8px;
      }
      #hello-status {
        min-height: 1.5em;
        margin: 1rem 0;
      }
      #hello-status.error {
        color: red;
      }
      .greeting {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 0;
        border-bottom: 1px solid #ccc;
        max-width: 600px;
      }
      .greeting-message {
        flex: 1;
        overflow-wrap: anywhere;
      }
    </style>
    <script src="/js/hello.js" defer></script>

    <h1>Greetings</h1>

    <h2 id="hello-form-title">New greeting</h2>
    <form id="hello-form" class="hello-form">
      <label>
        Name<br />
        <input type="text" name="name" required />
      </label>
      <label>
        Language<br />
        <select name="language">
          <option value="en">English</option>
          <option value="es">Spanish</option>
          <option value="uk">Ukrainian</option>
        </select>
      </label>
      <button type="submit">Save</button>
      <button type="button" id="hello-cancel" hidden>Cancel</button>
    </form>
    <div id="hello-status" role="status"></div>

    <h2>All greetings</h2>
    <label>
      Show:
      <select id="hello-filter">
        <option value="">All languages</option>
        <option value="en">English</option>
        <option value="es">Spanish</option>
        <option value="uk">Ukrainian</option>
      </select>
    </label>
    <div id="hello-list">Loading...</div>
  `;

  return layout({ title: "Greetings", content, user });
}
