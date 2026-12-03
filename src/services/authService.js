import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {
  findUserByEmail,
  createUser,
  findUserByVerificationToken,
  verifyUserEmail,
} from "../repositories/userRepository.js";

const VERIFICATION_TTL_HOURS = 24;

function createHttpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

export async function registerUser({ name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase();

  const existing = await findUserByEmail(normalizedEmail);
  if (existing) {
    throw createHttpError(409, "El correo electrónico ya está registrado");
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const verificationToken = crypto.randomBytes(32).toString("hex");
  const verificationExpires = new Date(
    Date.now() + VERIFICATION_TTL_HOURS * 60 * 60 * 1000
  );

  const user = await createUser({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    verificationToken,
    verificationExpires,
  });

  // TODO: enviar email con verificationToken cuando conectemos SMTP
  return {
    user,
    verificationToken,
  };
}

export async function verifyAccount(token) {
  if (!token) {
    throw createHttpError(400, "Token de verificación requerido");
  }

  const user = await findUserByVerificationToken(token);
  if (!user) {
    throw createHttpError(400, "Token de verificación inválido");
  }

  if (user.is_verified) {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      is_verified: true,
    };
  }

  if (user.verification_expires && new Date(user.verification_expires) < new Date()) {
    throw createHttpError(400, "El token de verificación ha expirado");
  }

  return await verifyUserEmail(user.id);
}

export async function loginUser({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await findUserByEmail(normalizedEmail);

  if (!user) {
    throw createHttpError(401, "Credenciales inválidas");
  }

  const validPassword = await bcrypt.compare(password, user.password_hash);
  if (!validPassword) {
    throw createHttpError(401, "Credenciales inválidas");
  }

  if (!user.is_verified) {
    throw createHttpError(403, "Debés verificar tu correo electrónico antes de iniciar sesión");
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw createHttpError(500, "JWT_SECRET no está configurado en el servidor");
  }

  const token = jwt.sign(
    { sub: user.id, role: user.role },
    secret,
    { expiresIn: "7d" }
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      is_verified: user.is_verified,
    },
  };
}