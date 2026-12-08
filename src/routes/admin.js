const { Router } = require("express");
const {
  createTimeBlock,
  listReservation,
} = require("../controllers/adminController");
const authenticateToken = require("../middlewares/auth");

const router = Router();

router.post("/time-blocks", authenticateToken, createTimeBlock);
router.get("/reservation", authenticateToken, listReservation);

module.exports = router;
