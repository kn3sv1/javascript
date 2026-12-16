import fs from "node:fs";
import path from "node:path";
import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-dist";
import { swaggerView } from "../views/swagger.js";

// The search pattern needs "/" even on Windows
const controllersDir = import.meta.dirname.replaceAll("\\", "/");

const swaggerOptions = {
  // Throw an error when an annotation is broken, instead of skipping it
  failOnErrors: true,
  definition: {
    openapi: "3.0.3",
    info: {
      title: "My App API",
      version: "1.0.0",
    },
    // Groups on the page. The other groups are described in their controllers
    tags: [
      { name: "Calculator", description: "Basic math with two numbers" },
      { name: "Coffee", description: "Coffee data as JSON" },
      { name: "Greek food", description: "Greek food data as JSON" },
      { name: "Media", description: "Uploaded files" },
    ],
    // Shapes that any controller can use in its annotation
    components: {
      schemas: {
        Error: {
          type: "object",
          properties: {
            error: { type: "string", example: "What went wrong" },
          },
        },
      },
    },
  },
  // Read @openapi comments from every controller
  apis: [`${controllersDir}/*.js`],
};

// The only files from the swagger-ui-dist package that the browser can get
const ASSET_TYPES = {
  "swagger-ui.css": "text/css; charset=utf-8",
  "swagger-ui-bundle.js": "text/javascript; charset=utf-8",
};

// GET /api-docs - the page with Swagger UI
export function getSwaggerUi(req, res) {
  res.statusCode = 200;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.end(swaggerView(req.user));
}

// GET /api-docs/swagger.json - documentation of all annotated controllers
export function getSwaggerJson(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  try {
    const spec = swaggerJsdoc(swaggerOptions);
    res.statusCode = 200;
    res.end(JSON.stringify(spec));
  } catch (error) {
    console.error(error);
    res.statusCode = 500;
    res.end(JSON.stringify({ error: "Could not read API annotations" }));
  }
}

// GET /api-docs/assets/:file - css and js of Swagger UI
export function getSwaggerAsset(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const fileName = url.pathname.split("/")[3];

  if (!Object.hasOwn(ASSET_TYPES, fileName)) {
    res.statusCode = 404;
    return res.end("Not Found");
  }

  const filePath = path.join(swaggerUi.getAbsoluteFSPath(), fileName);
  const stream = fs.createReadStream(filePath);

  stream.on("error", (error) => {
    console.error(error);
    res.statusCode = 500;
    res.end("Internal Server Error");
  });

  res.statusCode = 200;
  res.setHeader("Content-Type", ASSET_TYPES[fileName]);
  stream.pipe(res);
}
