// Utilizamos el cliente de Prisma y el adaptador de Postgres para Prisma 7
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  // Creación de usuarios de demostración
  //const users = [
  //{ name: "Usuario 1", email: "usuario1@ejemplo.com" },
  //{ name: "Usuario 2", email: "usuario2@ejemplo.com" },
  //{ name: "Usuario 3", email: "usuario3@ejemplo.com" },
  //];
  //for (const user of users) {
  //await prisma.user.create({
  //data: user,
  //});
  //}
  //console.log("Usuarios de demostración creados con éxito");
  await prisma.user.deleteMany(); // Elimina todos los registros de la tabla "User"
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());
