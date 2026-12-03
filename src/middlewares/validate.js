export function requireFields(fields = []) {
  return (req, res, next) => {
    const missing = fields.filter(
      (field) =>
        req.body[field] === undefined ||
        req.body[field] === null ||
        String(req.body[field]).trim() === ""
    );

    if (missing.length > 0) {
      return res.status(400).json({
        ok: false,
        error: "Faltan campos obligatorios",
        details: missing.map((f) => `${f} es requerido`),
      });
    }

    next();
  };
}