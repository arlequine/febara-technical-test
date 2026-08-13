import { Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { z } from 'zod';
import { User } from '../models/User';
import { env } from '../config/env';
import { AuthRequest } from '../types';
import { asyncHandler } from '../utils/asyncHandler';
import { AppError } from '../middleware/errorHandler';

const registerSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
  name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
});

const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'Contraseña requerida'),
});

function generateToken(userId: string, email: string): string {
  const options: SignOptions = { expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'] };
  return jwt.sign({ userId, email }, env.JWT_SECRET, options);
}

export const register = asyncHandler(async (req: AuthRequest, res: Response) => {
  const data = registerSchema.parse(req.body);

  const existingUser = await User.findOne({ email: data.email });
  if (existingUser) {
    throw new AppError(409, 'El email ya está registrado');
  }

  const hashedPassword = await bcrypt.hash(data.password, 12);
  const user = await User.create({
    email: data.email,
    password: hashedPassword,
    name: data.name,
  });

  const token = generateToken(user._id.toString(), user.email);

  res.status(201).json({
    message: 'Usuario registrado exitosamente',
    token,
    user: {
      id: user._id,
      email: user.email,
      name: user.name,
    },
  });
});

export const login = asyncHandler(async (req: AuthRequest, res: Response) => {
  const data = loginSchema.parse(req.body);

  const user = await User.findOne({ email: data.email });
  if (!user) {
    throw new AppError(401, 'Credenciales inválidas');
  }

  const isValidPassword = await bcrypt.compare(data.password, user.password);
  if (!isValidPassword) {
    throw new AppError(401, 'Credenciales inválidas');
  }

  const token = generateToken(user._id.toString(), user.email);

  res.json({
    message: 'Inicio de sesión exitoso',
    token,
    user: {
      id: user._id,
      email: user.email,
      name: user.name,
    },
  });
});

export const getProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = await User.findById(req.user!.userId).select('-password');
  if (!user) {
    throw new AppError(404, 'Usuario no encontrado');
  }

  res.json({
    id: user._id,
    email: user.email,
    name: user.name,
    createdAt: user.createdAt,
  });
});
