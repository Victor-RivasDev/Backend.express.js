const express = require("express");
const routes = require("./src/routes");
const app = express();

app.use(express.json());
app.use("/api", routes);

app.get("/", (req, res) => {
  res.send("Hola mundo desde Express.js");
});
