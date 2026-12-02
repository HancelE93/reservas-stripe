import { NextFunction, Request, Response } from 'express';
import { availabilityQuerySchema, createSpaceSchema } from './spaces.schema';
import * as spacesService from './spaces.service';

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const spaces = await spacesService.listSpaces(category);
    res.json({ spaces });
  } catch (err) {
    next(err);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const space = await spacesService.getSpaceById(String(req.params.id));
    res.json({ space });
  } catch (err) {
    next(err);
  }
}

export async function availability(req: Request, res: Response, next: NextFunction) {
  try {
    const { date } = availabilityQuerySchema.parse(req.query);
    const data = await spacesService.getSpaceAvailability(String(req.params.id), date);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const input = createSpaceSchema.parse(req.body);
    const space = await spacesService.createSpace(input);
    res.status(201).json({ space });
  } catch (err) {
    next(err);
  }
}
