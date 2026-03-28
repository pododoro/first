"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { createSeedStore } from "@/data/seed";
import {
  addBean,
  addBrewLog,
  createEmptyStore,
  readStore,
  writeStore,
} from "@/lib/storage";
import type { BeanFormInput, BrewLogDraft, CoffeeStore } from "@/lib/types";

interface CoffeeContextValue {
  store: CoffeeStore;
  hydrated: boolean;
  createBean: (input: BeanFormInput) => ReturnType<typeof addBean>;
  createBrewLog: (draft: BrewLogDraft) => ReturnType<typeof addBrewLog>;
  resetToSeedData: () => void;
  resetToEmptyData: () => void;
}

const CoffeeContext = createContext<CoffeeContextValue | undefined>(undefined);

export function CoffeeProvider({ children }: { children: React.ReactNode }) {
  const [store, setStore] = useState<CoffeeStore>(() => createSeedStore());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const loaded = readStore();
      setStore(loaded);
      setHydrated(true);
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    writeStore(store);
  }, [hydrated, store]);

  const createBean = (input: BeanFormInput) => {
    const result = addBean(store, input);
    setStore(result.store);
    return result;
  };

  const createBrewLog = (draft: BrewLogDraft) => {
    const result = addBrewLog(store, draft);
    setStore(result.store);
    return result;
  };

  const resetToSeedData = () => {
    setStore(createSeedStore());
    setHydrated(true);
  };

  const resetToEmptyData = () => {
    setStore(createEmptyStore());
    setHydrated(true);
  };

  return (
    <CoffeeContext.Provider
      value={{
        store,
        hydrated,
        createBean,
        createBrewLog,
        resetToSeedData,
        resetToEmptyData,
      }}
    >
      {children}
    </CoffeeContext.Provider>
  );
}

export function useCoffee() {
  const context = useContext(CoffeeContext);
  if (!context) {
    throw new Error("useCoffee must be used within CoffeeProvider");
  }

  return context;
}
