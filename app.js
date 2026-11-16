require("dotenv").config();
const express = require("express");
const bodyParser = require("body-parser");
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const LoggerMiddleware = require("./middlewares/logger");
const errorHandler = require("./middlewares/errorHandler");
const autheticateToken = require("./middlewares/auth");

const {
  validateUser,
  isValidName,
  isValidEmail,
} = require("./utils/validation");

const fs = require("fs");
const path = require("path");
const { error } = require("console");
const userFilePath = path.join(__dirname, "users.json");
const app = express();

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(LoggerMiddleware);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.get("/", (req, res) => {
  res.send(`
        <h1>Bienvenido a mi API REST</h1> 
        <p>para mas informacion sobre mis servicios visite <a href="https://github.com/Victor-RivasDev">https://github.com/Victor-RivasDev</a></p>
        <p>La aplicacion corre en el puerto: ${PORT}... Gracias por visitarnos!!😮😮</p>
    `);
});

app.get("/users/:id", (req, res) => {
  const userId = req.params.id;
  res.send(`<h1>Mostrando usuario con ID: ${userId}</h1>`);
});

app.get("/search", (req, res) => {
  const terms = req.query.termino || "No especificado";
  const category = req.query.categoria || "Todas";

  res.send(`
        <h1>Resultados de Busqueda:</h1> 
        <p>Término: ${terms}</p>
        <p>Categoria: ${category} </p> 
        `);
});

app.post("/form", (req, res) => {
  const name = req.body.name || "Anónimo";
  const email = req.body.email || "No proporcionado";
  res.json({
    message: "Datos recibido",
    data: {
      name,
      email,
    },
  });
});
app.post("/api/data", (req, res) => {
  const data = req.body;
  if (!data || Object.keys(data).length === 0) {
    return res.status(400).json({ error: "No se recibieron datos" });
  }
  res.status(201).json({
    message: "datos recibidos correctamente",
    data,
  });
});

app.get("/users", (req, res) => {
  fs.readFile(userFilePath, "utf-8", (err, data) => {
    if (err) {
      return res.status(500).json({ error: "Error con la conexion de datos." });
    }
    const users = JSON.parse(data);
    res.json(users);
  });
});

app.post("/users", (req, res) => {
  const { name, email } = req.body;

  fs.readFile(userFilePath, "utf-8", (err, data) => {
    if (err) {
      return res.status(500).json({ error: "Error con la conexión de datos." });
    }

    let users = [];
    try {
      users = data ? JSON.parse(data) : [];
    } catch (parseError) {
      return res
        .status(500)
        .json({ error: "Error al procesar los datos de usuarios." });
    }

    // Ejecutar la validación centralizada
    const validation = validateUser({ name, email }, users);
    if (!validation.isValid) {
      return res.status(400).json({ errors: validation.errors });
    }

    // Crear el nuevo usuario
    const newUser = {
      id: Date.now().toString(),
      name,
      email,
    };

    users.push(newUser);

    fs.writeFile(userFilePath, JSON.stringify(users, null, 2), (err) => {
      if (err) {
        return res.status(500).json({ error: "Error al guardar el usuario." });
      }
      return res.status(201).json(newUser);
    });
  });
});

app.put("/users/:id", (req, res) => {
  const userId = req.params.id;
  const { name, email } = req.body;

  fs.readFile(userFilePath, "utf-8", (err, data) => {
    if (err) {
      return res.status(500).json({ error: "Error con conexión de datos." });
    }

    let users = [];
    try {
      users = data ? JSON.parse(data) : [];
    } catch (parseError) {
      return res
        .status(500)
        .json({ error: "Error al procesar los datos de usuarios." });
    }

    // Buscar si el usuario existe
    const userIndex = users.findIndex((u) => u.id == userId);
    if (userIndex === -1) {
      return res.status(404).json({ error: "Usuario no encontrado." });
    }

    const currentUser = users[userIndex];

    // Validar campos individuales si vienen en el body
    const errors = [];

    if (name !== undefined && !isValidName(name)) {
      errors.push("El nombre debe tener al menos tres caracteres.");
    }

    if (email !== undefined) {
      if (!isValidEmail(email)) {
        errors.push("El correo electrónico no es válido.");
      } else if (users.some((u) => u.email === email && u.id != userId)) {
        errors.push("El correo electrónico ya está en uso por otro usuario.");
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }

    // Actualizar los campos que llegaron en el body
    const updatedUser = {
      ...currentUser,
      ...(name && { name }),
      ...(email && { email }),
    };

    users[userIndex] = updatedUser;

    fs.writeFile(userFilePath, JSON.stringify(users, null, 2), (err) => {
      if (err) {
        return res
          .status(500)
          .json({ error: "Error al actualizar el usuario." });
      }
      return res.json(updatedUser);
    });
  });
});

app.delete("/users/:id", (req, res) => {
  const userId = req.params.id;

  fs.readFile(userFilePath, "utf-8", (err, data) => {
    if (err) {
      return res.status(500).json({ error: "Error con la conexión de datos." });
    }

    let users = [];
    try {
      users = data ? JSON.parse(data) : [];
    } catch (parseError) {
      return res
        .status(500)
        .json({ error: "Error al procesar los datos de usuarios." });
    }

    // Buscar si el usuario existe
    const userIndex = users.findIndex((u) => u.id == userId);
    if (userIndex === -1) {
      return res.status(404).json({ error: "Usuario no encontrado." });
    }

    // Eliminar el usuario
    users.splice(userIndex, 1);

    fs.writeFile(userFilePath, JSON.stringify(users, null, 2), (err) => {
      if (err) {
        return res.status(500).json({ error: "Error al eliminar el usuario." });
      }
      return res.json({ message: "Usuario eliminado correctamente." });
    });
  });
});

app.get("/error", (req, res, next) => {
  next(new Error("Error de prueba para el middleware de manejo de errores"));
});

app.get("/db-users", async (req, res) => {
  try {
    const users = await prisma.user.findMany();
    res.json(users);
  } catch (error) {
    console.error("Error al obtener usuarios de la base de datos:", error);
    res
      .status(500)
      .json({ error: "Error al obtener usuarios de la base de datos" });
  }
});

app.get("/protected-route", autheticateToken, (req, res) => {
  res.send(
    "Esta es una ruta protegida. Solo los usuarios autenticados pueden acceder a ella.",
  );
});

app.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = await prisma.user.create({
    data: {
      email,
      name,
      password: hashedPassword,
      role: "USER",
    },
  });
  res.status(201).json({ message: "Usuario registrado exitosamente" });
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user)
    return res.status(401).json({ message: "Correo o contraseña incorrectos" });

  const validPassword = await bcrypt.compare(password, user.password);
  if (!validPassword)
    return res.status(401).json({ message: "Correo o contraseña incorrectos" });

  const token = jwt.sign(
    { userId: user.id, role: user.role },
    process.env.JWT_SECRET,
    {
      expiresIn: "1h",
    },
  );

  res.json({ token });
});
app.listen(PORT, () => {
  console.log(`Servidor: http://localhost:${PORT}`);
});
