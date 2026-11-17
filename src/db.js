// db.js
require("dotenv").config();
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
const { Pool } = require("pg");

// Creamos el pool con la URL de conexión
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Configuramos el adaptador para Prisma 7
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

module.exports = prisma;
