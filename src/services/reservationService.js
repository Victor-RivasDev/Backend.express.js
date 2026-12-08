const prisma = require("../db");

const parseId = (value, label = "id") => {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed <= 0) {
    const err = new Error(`${label} inválido`);
    err.statusCode = 400;
    throw err;
  }
  return parsed;
};

const parseDate = (value) => {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) {
    const err = new Error("Fecha inválida");
    err.statusCode = 400;
    throw err;
  }
  return date;
};

exports.createReservation = async (data) => {
  const appointmentDate = parseDate(data.date);
  const userId = parseId(data.userId, "userId");
  const timeblockId = parseId(data.timeblockId, "timeblockId");

  const conflict = await prisma.appointment.findFirst({
    where: {
      date: appointmentDate,
      timeblockId,
    },
  });

  if (conflict) {
    const err = new Error("El horario ya está ocupado");
    err.statusCode = 409;
    throw err;
  }

  return prisma.appointment.create({
    data: {
      date: appointmentDate,
      userId,
      timeblockId,
    },
    include: {
      user: {
        select: { id: true, name: true, email: true },
      },
      timeblock: true,
    },
  });
};

exports.getReservation = async (id) => {
  const reservationId = parseId(id, "id");

  return prisma.appointment.findUnique({
    where: { id: reservationId },
    include: {
      user: {
        select: { id: true, name: true, email: true },
      },
      timeblock: true,
    },
  });
};

exports.updateReservation = async (id, data) => {
  const reservationId = parseId(id, "id");

  const existing = await prisma.appointment.findUnique({
    where: { id: reservationId },
  });

  if (!existing) {
    const err = new Error("Reserva no encontrada");
    err.statusCode = 404;
    throw err;
  }

  const appointmentDate =
    data.date !== undefined ? parseDate(data.date) : existing.date;
  const userId =
    data.userId !== undefined
      ? parseId(data.userId, "userId")
      : existing.userId;
  const timeblockId =
    data.timeblockId !== undefined
      ? parseId(data.timeblockId, "timeblockId")
      : existing.timeblockId;

  const conflict = await prisma.appointment.findFirst({
    where: {
      date: appointmentDate,
      timeblockId,
      id: { not: reservationId },
    },
  });

  if (conflict) {
    const err = new Error("El horario ya está ocupado");
    err.statusCode = 409;
    throw err;
  }

  return prisma.appointment.update({
    where: { id: reservationId },
    data: {
      date: appointmentDate,
      userId,
      timeblockId,
    },
    include: {
      user: {
        select: { id: true, name: true, email: true },
      },
      timeblock: true,
    },
  });
};

exports.deleteReservation = async (id) => {
  const reservationId = parseId(id, "id");

  const existing = await prisma.appointment.findUnique({
    where: { id: reservationId },
  });

  if (!existing) {
    const err = new Error("Reserva no encontrada");
    err.statusCode = 404;
    throw err;
  }

  return prisma.appointment.delete({
    where: { id: reservationId },
  });
};

exports.listUserReservations = async (userId) => {
  const parsedUserId = parseId(userId, "userId");

  return prisma.appointment.findMany({
    where: {
      userId: parsedUserId,
    },
    include: {
      timeblock: true,
    },
    orderBy: {
      date: "asc",
    },
  });
};

exports.listReservations = async (filters = {}) => {
  const page = Math.max(Number.parseInt(filters.page, 10) || 1, 1);
  const limit = Math.min(
    Math.max(Number.parseInt(filters.limit, 10) || 10, 1),
    100,
  );
  const skip = (page - 1) * limit;

  const where = {};

  if (filters.userId) {
    where.userId = parseId(filters.userId, "userId");
  }

  if (filters.timeblockId) {
    where.timeblockId = parseId(filters.timeblockId, "timeblockId");
  }

  if (filters.from || filters.to) {
    where.date = {};
    if (filters.from) where.date.gte = parseDate(filters.from);
    if (filters.to) where.date.lte = parseDate(filters.to);
  }

  const [appointments, total] = await Promise.all([
    prisma.appointment.findMany({
      where,
      skip,
      take: limit,
      orderBy: { date: "asc" },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
        timeblock: true,
      },
    }),
    prisma.appointment.count({ where }),
  ]);

  return {
    data: appointments,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};
