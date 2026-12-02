import { NextFunction, Request, Response } from 'express';
import { createBookingSchema } from './bookings.schema';
import * as bookingsService from './bookings.service';

export async function createCheckout(req: Request, res: Response, next: NextFunction) {
  try {
    const input = createBookingSchema.parse(req.body);
    const result = await bookingsService.createBookingAndCheckout(
      req.user!.userId,
      req.user!.email,
      input
    );
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function myBookings(req: Request, res: Response, next: NextFunction) {
  try {
    const bookings = await bookingsService.getUserBookings(req.user!.userId);
    res.json({ bookings });
  } catch (err) {
    next(err);
  }
}

export async function getBySession(req: Request, res: Response, next: NextFunction) {
  try {
    const booking = await bookingsService.getBookingBySession(
      String(req.params.sessionId),
      req.user!.userId
    );
    res.json({ booking });
  } catch (err) {
    next(err);
  }
}

export async function cancel(req: Request, res: Response, next: NextFunction) {
  try {
    const booking = await bookingsService.cancelPendingBooking(
      String(req.params.id),
      req.user!.userId
    );
    res.json({ booking });
  } catch (err) {
    next(err);
  }
}
