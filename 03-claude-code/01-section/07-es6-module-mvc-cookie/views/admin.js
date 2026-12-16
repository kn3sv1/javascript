import { layout } from "./layout.js";

export function adminView(user) {
  const content = `
    <h1>Admin Page</h1>
    <p>Welcome, <b>${user}</b>! Only logged-in users can see this page.</p>
    <ul>
      <li><a href="/media">Upload photos</a></li>
      <li><a href="/hello">Manage greetings</a></li>
    </ul>
  `;

  return layout({ title: "Admin", content, user });
}
