const app = require("./app");
require("dotenv").config();
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);

  console.log("🔍 DATABASE_URL actual:", process.env.DATABASE_URL);
  console.log("🔍 La clave secreta es:", process.env.JWT_SECRET);

  const { PrismaClient } = require("@prisma/client");
  const { PrismaPg } = require("@prisma/adapter-pg");

  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  const prisma = new PrismaClient({ adapter });

  module.exports = prisma;
});
