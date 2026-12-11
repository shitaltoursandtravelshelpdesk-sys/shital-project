import React, { createContext, useContext, useMemo, useReducer } from 'react';
import { Booking, ChecklistEntry, DutyOdometer, FuelEntry, KmReading, TripKmLog, VehicleIssue } from '../types';
import { initialVehicleKm, sampleFuelEntries, sampleTripLogs } from '../data/mockData';

export type TripStatus = 'Pending' | 'Accepted' | 'SafetyDone' | 'InProgress' | 'PaymentPending' | 'Completed';
export type KmPoint = keyof DutyOdometer;

export interface PaymentInfo {
  ref: string;
  paidAt: string; // ISO string
}

/** Vehicle records that outlive a single trip (kept when a new booking is selected). */
export interface FleetState {
  /** Latest known meter reading per vehicle number. */
  lastKm: Record<string, number>;
  fuel: FuelEntry[];
  tripLogs: TripKmLog[];
}

export interface TripState {
  currentBooking: Booking | null;
  status: TripStatus;
  checklist: ChecklistEntry[];
  startTime: number | null;
  endTime: number | null;
  payment: PaymentInfo | null;
  issues: VehicleIssue[];
  odometer: DutyOdometer;
  fleet: FleetState;
}

type Action =
  | { type: 'SELECT_BOOKING'; booking: Booking }
  | { type: 'ACCEPT' }
  | { type: 'SAFETY_DONE'; checklist: ChecklistEntry[] }
  | { type: 'START_TRIP'; startTime: number }
  | { type: 'END_TRIP'; endTime: number }
  | { type: 'PAYMENT_RECEIVED'; payment: PaymentInfo }
  | { type: 'COMPLETE' }
  | { type: 'REPORT_ISSUE'; issue: VehicleIssue }
  | { type: 'RECORD_KM'; point: KmPoint; reading: KmReading }
  | { type: 'ADD_FUEL'; entry: FuelEntry }
  | { type: 'RESET' };

const tripInitial = {
  currentBooking: null,
  status: 'Pending' as TripStatus,
  checklist: [],
  startTime: null,
  endTime: null,
  payment: null,
  issues: [],
  odometer: {},
};

const initialState: TripState = {
  ...tripInitial,
  fleet: { lastKm: { ...initialVehicleKm }, fuel: sampleFuelEntries, tripLogs: sampleTripLogs },
};

function reducer(state: TripState, action: Action): TripState {
  switch (action.type) {
    case 'SELECT_BOOKING':
      // Selecting a different booking starts a fresh trip state (vehicle records are kept).
      if (state.currentBooking?.id === action.booking.id) return { ...state, currentBooking: action.booking };
      return { ...tripInitial, fleet: state.fleet, currentBooking: action.booking };
    case 'ACCEPT':
      return { ...state, status: 'Accepted' };
    case 'SAFETY_DONE':
      return { ...state, status: 'SafetyDone', checklist: action.checklist };
    case 'START_TRIP':
      return { ...state, status: 'InProgress', startTime: action.startTime, endTime: null };
    case 'END_TRIP':
      return { ...state, status: 'PaymentPending', endTime: action.endTime };
    case 'PAYMENT_RECEIVED':
      return { ...state, payment: action.payment };
    case 'COMPLETE':
      return { ...state, status: 'Completed' };
    case 'REPORT_ISSUE':
      return { ...state, issues: [...state.issues, action.issue] };
    case 'RECORD_KM': {
      const odometer = { ...state.odometer, [action.point]: action.reading };
      const b = state.currentBooking;
      const lastKm = b ? { ...state.fleet.lastKm, [b.vehicle.number]: action.reading.km } : state.fleet.lastKm;
      let tripLogs = state.fleet.tripLogs;
      const { garageOut } = odometer;
      if (action.point === 'garageIn' && b && garageOut) {
        tripLogs = [
          ...tripLogs,
          {
            bookingNo: b.bookingNo,
            vehicleNo: b.vehicle.number,
            date: action.reading.at,
            route: b.pickup.name + ' → ' + b.drop.name,
            garageOut: garageOut.km,
            garageIn: action.reading.km,
          },
        ];
      }
      return { ...state, odometer, fleet: { ...state.fleet, lastKm, tripLogs } };
    }
    case 'ADD_FUEL':
      return {
        ...state,
        fleet: {
          ...state.fleet,
          fuel: [...state.fleet.fuel, action.entry],
          lastKm: { ...state.fleet.lastKm, [action.entry.vehicleNo]: action.entry.closeKm },
        },
      };
    case 'RESET':
      return { ...tripInitial, fleet: state.fleet };
    default:
      return state;
  }
}

interface TripContextValue {
  state: TripState;
  dispatch: React.Dispatch<Action>;
}

const TripContext = createContext<TripContextValue | undefined>(undefined);

export const TripProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialState);
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <TripContext.Provider value={value}>{children}</TripContext.Provider>;
};

export const useTrip = (): TripContextValue => {
  const ctx = useContext(TripContext);
  if (!ctx) throw new Error('useTrip must be used inside <TripProvider>');
  return ctx;
};

/** KM driven in a duty, office to office. */
export const dutyKm = (o: { garageOut: number; garageIn: number }) => o.garageIn - o.garageOut;

/**
 * Vehicle's fuel economy and latest diesel rate, from its diesel entries.
 * Used to estimate the diesel cost of a trip (the actual fill happens later).
 */
export const fuelStats = (fleet: FleetState, vehicleNo: string): { avg: number; rate: number } | null => {
  const fills = fleet.fuel.filter((f) => f.vehicleNo === vehicleNo && f.litres > 0);
  if (!fills.length) return null;
  const recent = fills.slice(-5); // last few fills reflect current condition of the car
  const km = recent.reduce((s, f) => s + Math.max(0, f.closeKm - f.startKm), 0);
  const litres = recent.reduce((s, f) => s + f.litres, 0);
  const last = fills[fills.length - 1];
  const avg = km > 0 ? km / litres : 0;
  return avg > 0 ? { avg, rate: last.amount / last.litres } : null;
};
