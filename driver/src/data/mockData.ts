import { Booking, BookingStatus, Driver, FuelEntry, Location, TripKmLog } from '../types';
import { API_URL } from '../config';

export const driver: Driver = {
  id: 'DRV001',
  name: 'Ajay Patel',
  role: 'Driver',
  phone: '9876543210',
  profile: {
    email: 'ajay.patel@shitaltours.in',
    dob: '1988-06-14',
    bloodGroup: 'B+',
    address: '12, Shanti Nagar, Chandkheda, Ahmedabad, Gujarat 382424',
    emergencyContact: { name: 'Meena Patel (Wife)', phone: '9876501234' },
    joinedOn: '2019-03-01',
    experienceSince: '2012-01-15',
    licenseType: 'LMV + Transport (Commercial)',
    totalTrips: 2840,
    rating: 4.8,
    documents: [
      { name: 'Driving Licence', number: 'GJ01 20120012345', validTill: '2032-01-14', verified: true },
      { name: 'Aadhaar Card', number: 'XXXX XXXX 4821', verified: true },
      { name: 'PAN Card', number: 'ABCPP1234K', verified: true },
      { name: 'Police Verification', number: 'PV/AHD/2024/5521', validTill: '2027-02-28', verified: true },
      { name: 'Driver Badge (PSV)', number: 'BDG-AHD-77810', validTill: '2026-12-20', verified: true },
      { name: 'Medical Fitness', number: 'MF-2025-0912', validTill: '2026-09-30', verified: false },
    ],
  },
};

export const bookings: Booking[] = [
  {
    id: 'b1',
    bookingNo: 'STT-2041',
    date: 'Fri, 25 Sep 2026',
    title: 'Hotel Hyatt Regency Ahmedabad',
    type: 'Guest Pickup',
    customer: 'Hyatt Regency Ahmedabad',
    pickupTime: '10:30 AM',
    pickup: {
      name: 'Hyatt Regency Ahmedabad',
      address: '17A, Ashram Rd, Usmanpura, Ahmedabad, Gujarat 380013',
      lat: 23.0395,
      lng: 72.566,
    },
    drop: {
      name: 'Narendra Modi Stadium',
      subtitle: 'Gate 2',
      address: 'Motera, Ahmedabad, Gujarat 380005',
      lat: 23.0917,
      lng: 72.5975,
    },
    vehicle: { model: 'Toyota Innova Crysta', number: 'GJ18BW9342' },
    passengers: 2,
    guestName: 'Mr Shah',
    guestPhone: '+919876543210',
    driverName: 'Ajay Patel',
    assignedBy: 'Operations Admin',
    assignedByPhone: '+919876500000',
    specialInstructions: 'N/A',
    amount: 1250,
    merchant: 'Shital Tours & Travels',
    upiId: 'shitaltours@upi',
    status: 'Pending Acceptance',
    isNew: true,
  },
];

/** Mock road path between pickup and drop (would come from a directions API). */
export const mockRoute: { latitude: number; longitude: number }[] = [
  { latitude: 23.0395, longitude: 72.566 },
  { latitude: 23.0462, longitude: 72.5671 },
  { latitude: 23.0538, longitude: 72.5702 },
  { latitude: 23.0611, longitude: 72.5768 },
  { latitude: 23.0689, longitude: 72.5826 },
  { latitude: 23.0764, longitude: 72.5871 },
  { latitude: 23.0838, longitude: 72.5925 },
  { latitude: 23.0917, longitude: 72.5975 },
];

/** "Narendra Modi Stadium" + "Gate 2" → "Narendra Modi Stadium Gate 2" */
export const fullPlaceName = (loc: Location): string =>
  loc.subtitle ? loc.name + ' ' + loc.subtitle : loc.name;

// Simple in-memory "store" until a backend exists.
export const getBookingById = (id: string): Booking | undefined => bookings.find((b) => b.id === id);

export const updateBookingStatus = (id: string, status: BookingStatus): void => {
  const booking = getBookingById(id);
  if (booking) {
    booking.status = status;
    booking.isNew = false;
  }
  // tell the website server too (ignored for sample bookings it doesn't know)
  fetch(API_URL + '/api/orders', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, status }),
  }).catch(() => {});
};

/** Pull orders placed on the website and merge them into the local list (newest first). */
export const fetchWebBookings = async (): Promise<Booking[]> => {
  // Give up after 8 s so a dead server doesn't leave requests hanging.
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  let res: Response;
  try {
    res = await fetch(API_URL + '/api/orders', { signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const remote = (await res.json()) as Booking[];
  for (const r of [...remote].reverse()) {
    const i = bookings.findIndex((b) => b.id === r.id);
    if (i >= 0) bookings[i] = r;
    else bookings.unshift(r);
  }
  return [...bookings];
};

// ---------------------------------------------------------------------------
// Vehicle meter / diesel records (sample data until the backend provides them)
// ---------------------------------------------------------------------------

/** Office car code per vehicle number (the "CAR CODE" column of the diesel sheet). */
export const vehicleCodes: Record<string, string> = {
  GJ18BW9342: 'STT015',
};

export const FUEL_CARDS = ['2103', '8362'];
export const PETROL_PUMPS = ['Indian Oil', 'HP', 'Bharat Petroleum', 'Reliance / Jio-bp', 'Nayara', 'Other'];

/** Latest known meter reading per vehicle. */
export const initialVehicleKm: Record<string, number> = {
  GJ18BW9342: 52650,
};

const sampleFuelBase = {
  vehicleNo: 'GJ18BW9342',
  vehicleModel: 'Toyota Innova Crysta',
  carCode: 'STT015',
  driver: 'Ajay Patel',
};

export const sampleFuelEntries: FuelEntry[] = [
  {
    ...sampleFuelBase,
    id: 'F1',
    date: '2026-11-03T09:10:00',
    startKm: 51400,
    closeKm: 51639,
    amount: 3445.8,
    litres: 35.19,
    payment: 'CARD',
    cardNo: '2103',
    invoiceNo: 'J2312',
    pump: 'Indian Oil',
    location: 'Full day ITC Narmada',
  },
  {
    ...sampleFuelBase,
    id: 'F2',
    date: '2026-11-12T18:40:00',
    startKm: 51639,
    closeKm: 52020,
    amount: 3551.6,
    litres: 35.77,
    payment: 'ONLINE',
    invoiceNo: '27230',
    pump: 'HP',
    location: 'Sidhpur (Hyatt)',
  },
  {
    ...sampleFuelBase,
    id: 'F3',
    date: '2026-11-20T08:15:00',
    startKm: 52020,
    closeKm: 52410,
    amount: 3939.32,
    litres: 40.23,
    payment: 'CARD',
    cardNo: '8362',
    invoiceNo: 'J0859',
    pump: 'Indian Oil',
    location: 'Point Black Event',
  },
];

export const sampleTripLogs: TripKmLog[] = [
  {
    bookingNo: 'SB-10412',
    vehicleNo: 'GJ18BW9342',
    date: '2026-11-25T21:30:00',
    route: 'Hyatt Regency Ahmedabad → Sola Science City',
    garageOut: 52410,
    garageIn: 52650,
  },
];
