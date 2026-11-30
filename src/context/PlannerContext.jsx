import React, { createContext, useContext, useState, useMemo, useEffect } from 'react';
import { calculateBottlePrice, calculateMonthlyPlan } from '../utils/calculations';

/**
 * UNIT III & VI: PLANNER CONTEXT & DERIVED STATE
 * Manages customer custom box builder, selected juices, quantities, bottle sizes,
 * and uses useMemo to compute live pricing without unnecessary re-renders.
 */
const PlannerContext = createContext(null);

export const PlannerProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem('juicetech_planner_items');
    return saved ? JSON.parse(saved) : [];
  });

  const [frequency, setFrequency] = useState('Daily');
  const [deliverySlot, setDeliverySlot] = useState('6:00 AM - 8:00 AM');
  const [startDate, setStartDate] = useState(() => {
    // Tomorrow as default start date
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [planName, setPlanName] = useState('My Custom Wellness Box');

  // Sync with localStorage
  useEffect(() => {
    localStorage.setItem('juicetech_planner_items', JSON.stringify(items));
  }, [items]);

  // Add juice to planner
  const addJuiceToPlanner = (juice, bottleSize = '500ml', quantity = 1) => {
    setItems((prevItems) => {
      const existingIndex = prevItems.findIndex(
        (item) => item.juiceId === juice._id && item.bottleSize === bottleSize
      );

      const unitPrice = calculateBottlePrice(juice.basePrice, bottleSize);

      if (existingIndex > -1) {
        // Immutably increment quantity
        const updated = [...prevItems];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity,
        };
        return updated;
      }

      // Add new item immutably
      return [
        ...prevItems,
        {
          juiceId: juice._id,
          juiceName: juice.name,
          category: juice.category,
          image: juice.image,
          basePrice: juice.basePrice,
          bottleSize,
          unitPrice,
          quantity,
        },
      ];
    });
  };

  // Update item quantity
  const updateQuantity = (juiceId, bottleSize, newQuantity) => {
    if (newQuantity <= 0) {
      removeJuice(juiceId, bottleSize);
      return;
    }

    setItems((prevItems) =>
      prevItems.map((item) =>
        item.juiceId === juiceId && item.bottleSize === bottleSize
          ? { ...item, quantity: newQuantity }
          : item
      )
    );
  };

  // Update bottle size for an existing item
  const updateBottleSize = (juiceId, oldSize, newSize) => {
    setItems((prevItems) =>
      prevItems.map((item) => {
        if (item.juiceId === juiceId && item.bottleSize === oldSize) {
          const unitPrice = calculateBottlePrice(item.basePrice, newSize);
          return { ...item, bottleSize: newSize, unitPrice };
        }
        return item;
      })
    );
  };

  // Remove juice from planner
  const removeJuice = (juiceId, bottleSize) => {
    setItems((prevItems) =>
      prevItems.filter(
        (item) => !(item.juiceId === juiceId && item.bottleSize === bottleSize)
      )
    );
  };

  // Clear planner
  const clearPlanner = () => {
    setItems([]);
  };

  /**
   * UNIT III: useMemo PERFORMANCE OPTIMIZATION
   * Derived state: recalculate totals only when items or frequency changes.
   */
  const planSummary = useMemo(() => {
    return calculateMonthlyPlan(items, frequency);
  }, [items, frequency]);

  const totalBottlesPerDay = useMemo(() => {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  }, [items]);

  const value = {
    items,
    frequency,
    deliverySlot,
    startDate,
    planName,
    planSummary,
    totalBottlesPerDay,
    addJuiceToPlanner,
    updateQuantity,
    updateBottleSize,
    removeJuice,
    clearPlanner,
    setFrequency,
    setDeliverySlot,
    setStartDate,
    setPlanName,
  };

  return <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>;
};

// Custom Hook to consume PlannerContext
export const usePlanner = () => {
  const context = useContext(PlannerContext);
  if (!context) {
    throw new Error('usePlanner must be used within a PlannerProvider');
  }
  return context;
};

export default PlannerContext;
