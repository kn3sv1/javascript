import { getHome } from "./controllers/home.js";
import { getAdmin } from "./controllers/admin.js";
import { getUser, getUsers } from "./controllers/users.js";
import { getProducts } from "./controllers/products.js";
import { getAngieInfo } from "./controllers/angie.js";
import { getRomaInfo } from "./controllers/roma.js";
import {
  getCoffee,
  getCoffeeDetail,
  getLastCoffeeApi,
} from "./controllers/coffee.js";
import { getGreekFood, getFoodDetail, getMainDishesApi } from "./controllers/greekFood.js";
import { getLogin, postLogin, getLogout, loginApi, logoutApi } from "./controllers/auth.js";
import { getMediaForm, postMediaForm, getFilesFromUploads } from "./controllers/media.js";
import { getCalculatorPage, calculate } from "./controllers/calculator.js";
import {
  getHelloPage,
  getGreetings,
  getGreeting,
  createGreeting,
  replaceGreeting,
  updateGreeting,
  deleteGreeting,
} from "./controllers/hello.js";
import {
  getNotesPage,
  getNotes,
  getNote,
  createNote,
  updateNote,
  deleteNote,
} from "./controllers/notes.js";
import { getSwaggerUi, getSwaggerJson, getSwaggerAsset } from "./controllers/swagger.js";

export const routes = [
  {
    method: "GET",
    path: "/",
    handler: getHome,
  },
  {
    method: "GET",
    path: "/admin",
    handler: getAdmin,
    protected: true, // only for logged-in users, checked in router.js
  },
  {
    method: "GET",
    path: "/users",
    handler: getUsers,
  },
  {
    method: "GET",
    path: "/users/:id",
    handler: getUser,
  },
  {
    method: "GET",
    path: "/products",
    handler: getProducts,
  },
  {
    method: "GET",
    path: "/angie",
    handler: getAngieInfo,
  },
  {
    method: "GET",
    path: "/roma",
    handler: getRomaInfo,
  },
  {
    method: "GET",
    path: "/coffee",
    handler: getCoffee,
  },
  {
    method: "GET",
    path: "/coffee/:id",
    handler: getCoffeeDetail,
  },
  {
    method: "GET",
    path: "/api/last-coffee",
    handler: getLastCoffeeApi,
  },
  {
    method: "GET",
    path: "/api/main-dishes",
    handler: getMainDishesApi,
  },
  {
    method: "GET",
    path: "/greek-food",
    handler: getGreekFood,
  },
  {
    method: "GET",
    path: "/greek-food/:id",
    handler: getFoodDetail,
  },
  {
    method: "GET",
    path: "/login",
    handler: getLogin,
  },
  {
    method: "POST",
    path: "/login",
    handler: postLogin,
  },
  {
    method: "GET",
    path: "/logout",
    handler: getLogout,
  },
    {
    method: "GET",
    path: "/media",
    handler: getMediaForm,
  },
    {
    method: "POST",
    path: "/api/media",
    handler: postMediaForm,
  },
    {
    method: "GET",
    path: "/api/media-list",
    handler: getFilesFromUploads,
  },
  {
    method: "GET",
    path: "/calculator",
    handler: getCalculatorPage,
  },
  {
    method: "GET",
    path: "/api/calculator/:operation",
    handler: calculate,
  },
  {
    method: "GET",
    path: "/hello",
    handler: getHelloPage,
  },
  {
    method: "GET",
    path: "/api/hello",
    handler: getGreetings,
  },
  {
    method: "POST",
    path: "/api/hello",
    handler: createGreeting,
  },
  {
    method: "GET",
    path: "/api/hello/:id",
    handler: getGreeting,
  },
  {
    method: "PUT",
    path: "/api/hello/:id",
    handler: replaceGreeting,
  },
  {
    method: "PATCH",
    path: "/api/hello/:id",
    handler: updateGreeting,
  },
  {
    method: "DELETE",
    path: "/api/hello/:id",
    handler: deleteGreeting,
  },
  {
    method: "POST",
    path: "/api/login",
    handler: loginApi,
  },
  {
    method: "POST",
    path: "/api/logout",
    handler: logoutApi,
  },
  {
    method: "GET",
    path: "/notes",
    handler: getNotesPage,
    protected: true,
  },
  {
    method: "GET",
    path: "/api/notes",
    handler: getNotes,
    protected: true,
  },
  {
    method: "POST",
    path: "/api/notes",
    handler: createNote,
    protected: true,
  },
  {
    method: "GET",
    path: "/api/notes/:id",
    handler: getNote,
    protected: true,
  },
  {
    method: "PUT",
    path: "/api/notes/:id",
    handler: updateNote,
    protected: true,
  },
  {
    method: "DELETE",
    path: "/api/notes/:id",
    handler: deleteNote,
    protected: true,
  },
  {
    method: "GET",
    path: "/api-docs",
    handler: getSwaggerUi,
  },
  {
    method: "GET",
    path: "/api-docs/swagger.json",
    handler: getSwaggerJson,
  },
  {
    method: "GET",
    path: "/api-docs/assets/:file",
    handler: getSwaggerAsset,
  },
];
