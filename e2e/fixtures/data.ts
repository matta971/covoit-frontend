import usersJson from './data/users.json';
import ridesJson from './data/rides.json';
import bookingsJson from './data/bookings.json';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface UserData {
  id: string;
  role: 'driver' | 'passenger';
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneDialCode: string;
  phoneNumber: string;
  token: string;
}

export interface RideData {
  id: string;
  from: string;
  to: string;
  departureTime: string; // ISO-8601 UTC
  totalSeats: number;
  availableSeats: number;
  driverEmail: string;
  price: number;
}

export interface BookingData {
  id: string;
  rideId: string;
  passengerEmail: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED';
}

export interface TestData {
  drivers: UserData[];
  passengers: UserData[];
  rides: RideData[];
  bookings: BookingData[];
}

// ─── Response types (mirror backend records) ──────────────────────────────────

export interface RideView {
  rideId: string;
  driverId: string;
  from: string;
  to: string;
  departureTime: string;
  totalSeats: number;
  availableSeats: number;
  status: string;
}

export interface BookingRequestView {
  bookingRequestId: string;
  rideId: string;
  passengerId: string;
  status: string;
  requestedAt: string;
  decidedAt: string | null;
  canceledAt: string | null;
}

// ─── Static dataset ───────────────────────────────────────────────────────────

const users = usersJson as UserData[];

export const DATA: TestData = {
  drivers:  users.filter((u) => u.role === 'driver'),
  passengers: users.filter((u) => u.role === 'passenger'),
  rides:    ridesJson as RideData[],
  bookings: bookingsJson as BookingData[],
};
