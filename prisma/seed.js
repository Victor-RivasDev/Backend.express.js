// prisma/seed.js
const bcrypt = require("bcryptjs");
const prisma = require("../src/db");

async function main() {
  console.log("🧹 Limpiando base de datos...");

  await prisma.appointment.deleteMany();
  await prisma.timeblock.deleteMany();
  await prisma.user.deleteMany();

  console.log("🌱 Insertando nuevos datos...");

  const hashedPasswordUser = await bcrypt.hash("password123", 10);
  const hashedPasswordAdmin = await bcrypt.hash("admin123", 10);

  const user1 = await prisma.user.create({
    data: {
      email: "user1@example.com",
      password: hashedPasswordUser,
      name: "User One",
      role: "USER",
    },
  });

  const user2 = await prisma.user.create({
    data: {
      email: "admin@example.com",
      password: hashedPasswordAdmin,
      name: "Admin User",
      role: "ADMIN",
    },
  });

  const timeBlock1 = await prisma.timeblock.create({
    data: {
      startTime: new Date("2023-10-01T09:00:00Z"),
      endTime: new Date("2023-10-01T10:00:00Z"),
    },
  });

  const timeBlock2 = await prisma.timeblock.create({
    data: {
      startTime: new Date("2023-10-01T10:00:00Z"),
      endTime: new Date("2023-10-01T11:00:00Z"),
    },
  });

  await prisma.appointment.create({
    data: {
      date: new Date("2023-10-01T09:00:00Z"),
      user: { connect: { id: user1.id } },
      timeblock: { connect: { id: timeBlock1.id } },
    },
  });

  await prisma.appointment.create({
    data: {
      date: new Date("2023-10-01T10:00:00Z"),
      user: { connect: { id: user2.id } },
      timeblock: { connect: { id: timeBlock2.id } },
    },
  });

  console.log("✅ Seed ejecutado con éxito.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
