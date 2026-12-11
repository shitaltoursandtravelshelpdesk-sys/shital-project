export type BookingStatus = 'Pending Acceptance' | 'Accepted' | 'Declined' | 'In Progress' | 'Completed';

export interface Vehicle {
  model: string;
  number: string;
}

export interface Driver {
  id: string;
  name: string;
  role: string;
  phone: string;
  avatarUrl?: string;
  profile?: DriverProfile;
}

export interface DriverDocument {
  name: string;
  number: string;
  /** ISO date, omitted for documents that never expire (e.g. Aadhaar). */
  validTill?: string;
  verified: boolean;
}

export interface DriverProfile {
  email?: string;
  dob: string; // ISO date
  bloodGroup?: string;
  address: string;
  emergencyContact: { name: string; phone: string };
  joinedOn: string; // ISO date the driver joined Shital Tours
  experienceSince: string; // ISO date the driver started driving professionally
  licenseType: string;
  totalTrips: number;
  rating: number;
  documents: DriverDocument[];
}

export interface Location {
  name: string;
  subtitle?: string;
  address: string;
  lat: number;
  lng: number;
}

export interface Booking {
  id: string;
  bookingNo: string;
  date: string;
  title: string;
  type: string;
  customer: string;
  pickupTime: string;
  pickup: Location;
  drop: Location;
  vehicle: Vehicle;
  passengers: number;
  guestName: string;
  guestPhone: string;
  driverName: string;
  assignedBy: string;
  assignedByPhone: string;
  specialInstructions: string;
  amount: number;
  merchant: string;
  upiId: string;
  status: BookingStatus;
  isNew: boolean;
}

export interface ChecklistEntry {
  key: string;
  label: string;
  checked: boolean;
}

export type RootStackParamList = {
  SignIn: undefined;
  MyDuties: undefined;
  Profile: undefined;
  FuelLog: undefined;
  FuelEntry: undefined;
  BookingDetail: { bookingId: string };
  SafetyCheck: { bookingId: string };
  ReadyToStart: undefined;
  TripInProgress: undefined;
  CollectPayment: undefined;
  /** paidAt is an ISO string so navigation state stays serializable */
  PaymentConfirmed: { transactionRef: string; paidAt: string };
};

export type IoniconName = import('react').ComponentProps<typeof import('@expo/vector-icons/Ionicons').default>['name'];
export type MciName = import('react').ComponentProps<
  typeof import('@expo/vector-icons/MaterialCommunityIcons').default
>['name'];

/** A vehicle problem reported by the driver, before or during a trip. */
export interface VehicleIssue {
  id: string;
  stage: 'pre-trip' | 'on-trip';
  category: string;
  note: string;
  photos: string[]; // local image URIs
  reportedAt: string; // ISO string
}

/** One odometer (meter) reading. */
export interface KmReading {
  km: number;
  at: string; // ISO string
}

/** Meter readings of a duty: when leaving the office and when back at the office. */
export interface DutyOdometer {
  garageOut?: KmReading;
  garageIn?: KmReading;
}

export interface TripKmLog {
  bookingNo: string;
  vehicleNo: string;
  date: string; // ISO
  route: string;
  garageOut: number;
  garageIn: number;
}

export type FuelPayment = 'CARD' | 'ONLINE' | 'CASH';

/** One row of the monthly "Diesel entry" sheet. */
export interface FuelEntry {
  id: string;
  date: string; // ISO
  vehicleNo: string;
  vehicleModel: string;
  carCode: string;
  driver: string;
  startKm: number; // meter at the previous fill
  closeKm: number; // meter at this fill
  amount: number; // ₹ (P & D & CNG)
  litres: number;
  payment: FuelPayment;
  cardNo?: string;
  invoiceNo?: string;
  pump: string;
  location: string;
}
