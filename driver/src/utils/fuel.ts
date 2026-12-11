import { Booking, FuelEntry, FuelPayment } from '../types';
import { FleetState } from '../context/TripContext';
import { driver, vehicleCodes } from '../data/mockData';

/** Diesel details entered alongside a meter reading. */
export interface FuelInput {
  amount: number;
  litres: number;
  payment: FuelPayment;
  cardNo?: string;
  invoiceNo?: string;
  pump: string;
}

/** Builds a diesel-sheet row; Start KM is the previous fill's Close KM for that vehicle. */
export const makeFuelEntry = (
  fleet: FleetState,
  booking: Booking,
  closeKm: number,
  input: FuelInput,
): FuelEntry => {
  const v = booking.vehicle;
  const prev = [...fleet.fuel].reverse().find((f) => f.vehicleNo === v.number);
  return {
    id: String(Date.now()),
    date: new Date().toISOString(),
    vehicleNo: v.number,
    vehicleModel: v.model,
    carCode: vehicleCodes[v.number] ?? '-',
    driver: driver.name,
    startKm: prev?.closeKm ?? fleet.lastKm[v.number] ?? closeKm,
    closeKm,
    amount: input.amount,
    litres: input.litres,
    payment: input.payment,
    cardNo: input.payment === 'CARD' ? input.cardNo : undefined,
    invoiceNo: input.invoiceNo,
    pump: input.pump,
    location: booking.pickup.name + ' → ' + booking.drop.name,
  };
};
