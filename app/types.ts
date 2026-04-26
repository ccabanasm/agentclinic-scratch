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
