export interface User {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  createdAt: string;
}

export interface Space {
  id: string;
  name: string;
  category: string;
  description: string;
  pricePerHourCents: number;
  capacity: number;
  location: string;
  imageUrl: string;
  isActive: boolean;
}

export interface AvailabilitySlot {
  hour: number;
  label: string;
  available: boolean;
}

export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'EXPIRED';

export interface Payment {
  id: string;
  bookingId: string;
  amountCents: number;
  currency: string;
  stripePaymentIntentId: string;
  status: 'SUCCEEDED' | 'FAILED' | 'REFUNDED';
  paidAt: string;
}

export interface Booking {
  id: string;
  bookingCode: string;
  userId: string;
  spaceId: string;
  date: string;
  startHour: number;
  endHour: number;
  totalCents: number;
  status: BookingStatus;
  stripeSessionId: string | null;
  createdAt: string;
  space: Space;
  payment?: Payment | null;
}
