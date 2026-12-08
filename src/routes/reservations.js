const { Router } = require("express");
const reservationController = require("../controllers/reservationController");
const authenticateToken = require("../middlewares/auth");

const router = Router();

router.get("/", authenticateToken, reservationController.listReservations);
router.post("/", authenticateToken, reservationController.createReservation);
router.get(
  "/user/:id",
  authenticateToken,
  reservationController.listUserReservations,
);
router.get("/:id", authenticateToken, reservationController.getReservation);
router.put("/:id", authenticateToken, reservationController.updateReservation);
router.delete(
  "/:id",
  authenticateToken,
  reservationController.deleteReservation,
);

module.exports = router;
