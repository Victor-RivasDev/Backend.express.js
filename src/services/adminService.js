const prisma = require("../db"); // Ajusta la ruta relativa según dónde esté tu servicio

const createTimeBlockService = async (startTime, endTime) => {
  const newTimeBlock = await prisma.timeBlock.create({
    data: {
      startTime: new Date(startTime),
      endTime: new Date(endTime),
    },
  });
  return newTimeBlock;
};

const ListReservationService = async () => {
  const reservations = await prisma.appointment.findMany({
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
        },
      },
      timeblock: true,
    },
  });
  return reservations;
};

module.exports = {
  createTimeBlockService,
  ListReservationService,
};
