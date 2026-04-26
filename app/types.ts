export interface Ailment {
  id: number;
  name: string;
  description: string;
}

export interface Therapy {
  id: number;
  name: string;
  description: string;
}

export interface Agent {
  id: number;
  name: string;
  type: string;
  ailment_name: string | null;
}

export type BookingStatus = "pending" | "confirmed" | "complete";

export interface Booking {
  id: number;
  agent_id: number;
  ailment_id: number;
  therapy_id: number;
  appointment_at: string;
  status: BookingStatus;
}

export interface BookingDetail {
  id: number;
  agent_name: string;
  ailment_name: string;
  therapy_name: string;
  appointment_at: string;
  status: BookingStatus;
}
