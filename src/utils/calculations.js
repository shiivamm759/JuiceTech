/**
 * UNIT I & UNIT III: JAVASCRIPT CONCEPTS & DERIVED STATE
 * Demonstrating Functional Programming, map(), filter(), reduce(), and Immutability.
 */

// Bottle size multipliers for dynamic price calculation
export const SIZE_MULTIPLIERS = {
  '250ml': 0.8,
  '500ml': 1.0,
  '1000ml': 1.8,
};

// Frequency delivery days multiplier per month (approx 30 days)
export const FREQUENCY_DAYS_PER_MONTH = {
  'Daily': 30,
  'Alternate Days': 15,
  'Mon-Fri Workdays': 22,
  'Weekly': 4,
};

/**
 * Pure function to calculate single bottle price given base price and volume.
 * Demonstrates: Destructuring, Default parameters, Math rounding.
 */
export const calculateBottlePrice = (basePrice, volume = '500ml') => {
  const multiplier = SIZE_MULTIPLIERS[volume] ?? 1.0;
  return Math.round(basePrice * multiplier);
};

/**
 * Pure function to compute per-delivery subtotal of selected juices.
 * Demonstrates: Array reduce(), Arrow functions, Object destructuring.
 */
export const calculateDailySubtotal = (items = []) => {
  return items.reduce((total, item) => {
    const { unitPrice, quantity } = item;
    return total + (unitPrice * quantity);
  }, 0);
};

/**
 * Pure function to compute monthly subscription plan totals with discount tiers.
 * Demonstrates: Derived state, conditional logic, immutability.
 */
export const calculateMonthlyPlan = (items = [], frequency = 'Daily') => {
  const dailyTotal = calculateDailySubtotal(items);
  const daysPerMonth = FREQUENCY_DAYS_PER_MONTH[frequency] || 30;
  const rawMonthlyTotal = dailyTotal * daysPerMonth;

  // Subscription Discount: 10% for Daily, 7% for Workdays, 5% for Alternate/Weekly
  let discountPercentage = 5;
  if (frequency === 'Daily') discountPercentage = 10;
  else if (frequency === 'Mon-Fri Workdays') discountPercentage = 7;

  const discountAmount = Math.round((rawMonthlyTotal * discountPercentage) / 100);
  const finalMonthlyTotal = rawMonthlyTotal - discountAmount;

  return {
    dailyTotal,
    daysPerMonth,
    rawMonthlyTotal,
    discountPercentage,
    discountAmount,
    finalMonthlyTotal,
    totalBottlesPerMonth: items.reduce((sum, i) => sum + i.quantity, 0) * daysPerMonth,
  };
};

/**
 * Filter and sort juices using immutable array techniques.
 * Demonstrates: Array filter(), Array sort(), Spread operator (...).
 */
export const filterAndSortJuices = (juices, { category, search, sortBy }) => {
  return juices
    .filter((juice) => {
      const matchesCategory = !category || category === 'All' || juice.category.toLowerCase() === category.toLowerCase();
      const matchesSearch = !search ||
        juice.name.toLowerCase().includes(search.toLowerCase()) ||
        juice.ingredients.some((ing) => ing.toLowerCase().includes(search.toLowerCase()));
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'price-low') return a.basePrice - b.basePrice;
      if (sortBy === 'price-high') return b.basePrice - a.basePrice;
      if (sortBy === 'rating') return b.rating - a.rating;
      return 0; // Default order
    });
};
