import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { prisma } from '../../lib/prisma';
import { AppError } from '../../middlewares/error.middleware';
import { LoginInput, RegisterInput } from './auth.schema';

function signToken(user: { id: string; email: string; role: 'USER' | 'ADMIN' }) {
  return jwt.sign(
    { userId: user.id, email: user.email, role: user.role },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] }
  );
}

function sanitizeUser(user: {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  createdAt: Date;
}) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

export async function registerUser(input: RegisterInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new AppError('Este correo ya está registrado', 409);
  }

  const passwordHash = await bcrypt.hash(input.password, 10);
  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      passwordHash,
    },
  });

  return {
    user: sanitizeUser(user),
    token: signToken(user),
  };
}

export async function loginUser(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user) {
    throw new AppError('Credenciales inválidas', 401);
  }

  const isValid = await bcrypt.compare(input.password, user.passwordHash);
  if (!isValid) {
    throw new AppError('Credenciales inválidas', 401);
  }

  return {
    user: sanitizeUser(user),
    token: signToken(user),
  };
}

export async function loginDemoUser() {
  const demoEmail = 'demo@sporthub.dev';
  let user = await prisma.user.findUnique({ where: { email: demoEmail } });

  if (!user) {
    const passwordHash = await bcrypt.hash('Demo1234!', 10);
    user = await prisma.user.create({
      data: {
        name: 'Usuario Demo',
        email: demoEmail,
        passwordHash,
      },
    });
  }

  return {
    user: sanitizeUser(user),
    token: signToken(user),
  };
}

export async function getProfile(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new AppError('Usuario no encontrado', 404);
  }
  return sanitizeUser(user);
}
