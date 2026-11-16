const { Router } = require("express");
const { register, login } = require("../controllers/authController");
const authenticateToken = require("../middlewares/authMiddleware");

const router = Router();

router.post("/register", register);
router.post("/login", login);

router.get("/protected", authenticateToken, (req, res) => {
  res.json({ message: "Acceso concedido a la ruta protegida" });
});

module.exports = router;
