import { NextFunction, Request, Response } from 'express';
import { loginSchema, registerSchema } from './auth.schema';
import * as authService from './auth.service';

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const input = registerSchema.parse(req.body);
    const result = await authService.registerUser(input);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const input = loginSchema.parse(req.body);
    const result = await authService.loginUser(input);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function demoLogin(_req: Request, res: Response, next: NextFunction) {
  try {
    const result = await authService.loginDemoUser();
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function me(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await authService.getProfile(req.user!.userId);
    res.json({ user });
  } catch (err) {
    next(err);
  }
}
