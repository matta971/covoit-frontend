export type AuthTokenView = {
  userId: string;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
};

export type UserView = {
  id: string;
  email: string;
  displayName: string;
  phoneDialCode: string;
  phoneNumber: string | null;
  status: string;
  roles: string[];
};

export type RideView = {
  rideId: string;
  driverId: string;
  from: string;
  to: string;
  departureTime: string;
  totalSeats: number;
  availableSeats: number;
  status: 'SCHEDULED' | 'CANCELED';
};

export type BookingRequestView = {
  bookingRequestId: string;
  rideId: string;
  passengerId: string;
  status: 'REQUESTED' | 'ACCEPTED' | 'REJECTED' | 'CANCELED';
  requestedAt: string;
  decidedAt: string | null;
  canceledAt: string | null;
};
