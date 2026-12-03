import {
  registerUser,
  verifyAccount,
  loginUser,
} from "../services/authService.js";
import { findUserById } from "../repositories/userRepository.js";

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    const result = await registerUser({ name, email, password });

    const response = {
      message: "Usuario registrado. Verificá tu correo electrónico para activar la cuenta.",
      user: result.user,
    };

    // En desarrollo devolvemos el token para poder probar la verificación sin SMTP todavía
    if (process.env.NODE_ENV !== "production") {
      response.verificationToken = result.verificationToken;
    }

    res.status(201).json(response);
  } catch (error) {
    next(error);
  }
}

export async function verifyEmail(req, res, next) {
  try {
    const token = req.query.token || req.body?.token;
    const user = await verifyAccount(token);

    res.status(200).json({
      message: "Cuenta verificada correctamente",
      user,
    });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const result = await loginUser({ email, password });

    res.status(200).json({
      message: "Inicio de sesión exitoso",
      ...result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getProfile(req, res, next) {
  try {
    const user = await findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }
    res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
}