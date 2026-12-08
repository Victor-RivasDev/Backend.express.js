const reservationService = require("../services/reservationService");

const handleError = (res, error) => {
  const statusCode = error.statusCode || 400;
  return res.status(statusCode).json({ error: error.message });
};

exports.createReservation = async (req, res) => {
  try {
    const reservation = await reservationService.createReservation(req.body);
    return res.status(201).json(reservation);
  } catch (error) {
    return handleError(res, error);
  }
};

exports.getReservation = async (req, res) => {
  try {
    const reservation = await reservationService.getReservation(req.params.id);
    if (!reservation) {
      return res.status(404).json({ error: "Reservation not found" });
    }
    return res.json(reservation);
  } catch (error) {
    return handleError(res, error);
  }
};

exports.updateReservation = async (req, res) => {
  try {
    const reservation = await reservationService.updateReservation(
      req.params.id,
      req.body,
    );
    if (!reservation) {
      return res.status(404).json({ error: "Reservation not found" });
    }
    return res.json(reservation);
  } catch (error) {
    return handleError(res, error);
  }
};

exports.deleteReservation = async (req, res) => {
  try {
    const result = await reservationService.deleteReservation(req.params.id);
    if (!result) {
      return res.status(404).json({ error: "Reservation not found" });
    }
    return res
      .status(204)
      .send({ message: "Reservation deleted successfully" });
  } catch (error) {
    return handleError(res, error);
  }
};

exports.listUserReservations = async (req, res) => {
  try {
    const reservations = await reservationService.listUserReservations(
      req.params.id,
    );
    return res.json(reservations);
  } catch (error) {
    return handleError(res, error);
  }
};

exports.listReservations = async (req, res) => {
  try {
    const result = await reservationService.listReservations(req.query);
    return res.json(result);
  } catch (error) {
    return handleError(res, error);
  }
};
