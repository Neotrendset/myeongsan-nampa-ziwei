import { ChartInput } from '../engine/ziweiEngine';

export interface SavedProfile {
  id: string;
  label: string;
  input: ChartInput;
  memo?: string;
  updatedAt?: string;
}
