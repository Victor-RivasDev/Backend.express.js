function authorizeAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: "Acceso denegado" });
  }

  if (req.user.role !== "ADMIN") {
    return res
      .status(403)
      .json({ error: "Acceso restringido a administradores" });
  }

  return next();
}

module.exports = authorizeAdmin;
