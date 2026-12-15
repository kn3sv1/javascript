import { layout } from "./layout.js";

export function swaggerView(user) {
  const content = `
    <link rel="stylesheet" href="/api-docs/assets/swagger-ui.css" />
    <style>
      /* Swagger UI has dark text, so keep it on white in dark mode too */
      #swagger-ui { background: #fff; padding-bottom: 1rem; }
    </style>
    <script src="/api-docs/assets/swagger-ui-bundle.js" defer></script>
    <script src="/js/swagger.js" defer></script>

    <div id="swagger-ui"></div>
  `;

  return layout({ title: "API Docs", content, user });
}
