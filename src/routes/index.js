const { Router } = require("express");
const router = Router();
const authRouter = require("./auth");
const adminRouter = require("./admin");
const reservationRouter = require("./reservations");

router.use("/auth", authRouter);
router.use("/admin", adminRouter);
router.use("/reservations", reservationRouter);

module.exports = router;
