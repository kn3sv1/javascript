import { layout } from "./layout.js";

export function errorView({ statusCode, message, user }) {
  // 401 = not logged in, so offer to log in
  let loginLink = "";
  if (statusCode === 401) {
    loginLink = `<p><a href="/login">Log in</a></p>`;
  }

  const content = `
    <h1>Error ${statusCode}</h1>
    <p>${message}</p>
    ${loginLink}
    <p><a href="/">← Back to the home page</a></p>
  `;

  return layout({ title: `Error ${statusCode}`, content, user });
}
