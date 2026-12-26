import { createContext, useContext } from "react";

export type StampApi = { stamps: readonly number[]; collect: (floor: number) => void; rideTo: (id: string) => void };
export const StampContext = createContext<StampApi>({ stamps: [], collect: () => {}, rideTo: () => {} });
export const useStamps = () => useContext(StampContext);
