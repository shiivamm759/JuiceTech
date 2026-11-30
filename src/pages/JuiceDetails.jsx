import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  Star,
  Check,
  Plus,
  Minus,
  Sparkles,
  ShieldCheck,
  Truck,
  Leaf,
  CalendarCheck,
} from 'lucide-react';
import api from '../services/api';
import Badge from '../common/Badge';
import Button from '../common/Button';
import LoadingSpinner from '../common/LoadingSpinner';
import Alert from '../common/Alert';
import { calculateBottlePrice } from '../utils/calculations';
import { usePlanner } from '../context/PlannerContext';
import { fallbackJuices } from '../data/fallbackJuices';

/**
 * UNIT II, III & VI: DYNAMIC PRODUCT DETAILS
 * Demonstrates: useParams() from React Router DOM, dynamic data fetching,
 * local state for bottle size and quantity, and direct planner addition.
 */
export const JuiceDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addJuiceToPlanner } = usePlanner();

  const [selectedSize, setSelectedSize] = useState('500ml');
  const [quantity, setQuantity] = useState(1);
  const [addedToast, setAddedToast] = useState(false);

  const fallbackMatch = fallbackJuices.find((j) => j._id === id);

  // Fetch juice details by ID with fallback
  const { data: juice = fallbackMatch, isLoading, isError = false } = useQuery({
    queryKey: ['juice', id],
    queryFn: async () => {
      try {
        const res = await api.get(`/juices/${id}`);
        return res.data.data;
      } catch (err) {
        return fallbackMatch;
      }
    },
    initialData: fallbackMatch,
  });

  if (isLoading) {
    return <LoadingSpinner message="Fetching recipe and nutrition details..." />;
  }

  if (isError || !juice) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 space-y-4">
        <Alert
          type="error"
          title="Juice Not Found"
          message="Could not retrieve this juice blend. It may have been rotated out or the link is broken."
        />
        <Link to="/juices">
          <Button variant="outline" icon={ArrowLeft}>
            Back to Catalogue
          </Button>
        </Link>
      </div>
    );
  }

  const unitPrice = calculateBottlePrice(juice.basePrice, selectedSize);
  const totalPrice = unitPrice * quantity;

  const handleAddAndStay = () => {
    addJuiceToPlanner(juice, selectedSize, quantity);
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2000);
  };

  const handleAddAndGoToPlanner = () => {
    addJuiceToPlanner(juice, selectedSize, quantity);
    navigate('/planner');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Back button */}
      <Link
        to="/juices"
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-brand-600 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Juice Catalogue
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        {/* Product Image Column */}
        <div className="space-y-4">
          <div className="relative rounded-3xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-md aspect-square">
            <img
              src={juice.image}
              alt={juice.name}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600' viewBox='0 0 600 600' fill='%23ecfdf5'%3E%3Crect width='600' height='600' fill='%23ecfdf5'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='32' font-weight='bold' fill='%23059669'%3E🍹 Fresh Cold-Pressed Blend%3C/text%3E%3C/svg%3E";
              }}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 left-4">
              <Badge variant="brand" size="lg">
                {juice.category}
              </Badge>
            </div>
            <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-bold text-slate-800 flex items-center gap-1.5 shadow-sm">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span>{juice.rating} / 5.0</span>
            </div>
          </div>

          {/* Quality Badges */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { icon: ShieldCheck, label: 'Cold-Pressed', sub: 'Zero heat damage' },
              { icon: Leaf, label: '100% Organic', sub: 'Pesticide-free' },
              { icon: Truck, label: 'Dawn Delivery', sub: '6:00 AM daily' },
            ].map((b, i) => (
              <div key={i} className="bg-white p-3 rounded-2xl border border-slate-100 text-center">
                <b.icon className="w-4 h-4 mx-auto text-brand-600 mb-1" />
                <p className="text-[11px] font-bold text-slate-800">{b.label}</p>
                <p className="text-[10px] text-slate-400">{b.sub}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Product Details & Purchase Configuration */}
        <div className="space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-citrus-600">
              {juice.category}
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              {juice.name}
            </h1>
            <p className="text-sm font-medium text-brand-700 italic">
              {juice.tagline}
            </p>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">
            {juice.description}
          </p>

          {/* Ingredients */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Ingredients in this blend
            </h3>
            <div className="flex flex-wrap gap-2">
              {juice.ingredients.map((ing, idx) => (
                <span
                  key={idx}
                  className="bg-brand-50/80 text-brand-800 text-xs font-medium px-3 py-1 rounded-xl border border-brand-200/50"
                >
                  {ing}
                </span>
              ))}
            </div>
          </div>

          {/* Nutritional Breakdown Table */}
          <div className="bg-slate-50/80 p-5 rounded-2xl border border-slate-100 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Nutritional Facts (Per 500ml Bottle)
            </h3>
            <div className="grid grid-cols-5 gap-2 text-center">
              <div className="bg-white p-2.5 rounded-xl border border-slate-100">
                <span className="text-sm font-extrabold text-slate-800 block">
                  {juice.nutrition?.calories || 110}
                </span>
                <span className="text-[10px] text-slate-400 font-medium">Calories</span>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-slate-100">
                <span className="text-sm font-extrabold text-slate-800 block">
                  {juice.nutrition?.carbs || '24g'}
                </span>
                <span className="text-[10px] text-slate-400 font-medium">Carbs</span>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-slate-100">
                <span className="text-sm font-extrabold text-slate-800 block">
                  {juice.nutrition?.protein || '2g'}
                </span>
                <span className="text-[10px] text-slate-400 font-medium">Protein</span>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-slate-100">
                <span className="text-sm font-extrabold text-citrus-600 block">
                  {juice.nutrition?.vitaminC || '85%'}
                </span>
                <span className="text-[10px] text-slate-400 font-medium">Vitamin C</span>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-slate-100">
                <span className="text-sm font-extrabold text-slate-800 block">
                  {juice.nutrition?.sugar || '18g'}
                </span>
                <span className="text-[10px] text-slate-400 font-medium">Nat. Sugar</span>
              </div>
            </div>
          </div>

          {/* Key Health Benefits */}
          {juice.benefits?.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Target Health Benefits
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-600">
                {juice.benefits.map((b, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Size & Quantity Selectors */}
          <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-5">
            {/* Size selection */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                1. Choose Bottle Size
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { size: '250ml', label: 'Compact Mini' },
                  { size: '500ml', label: 'Standard Daily' },
                  { size: '1000ml', label: 'Family Jumbo' },
                ].map(({ size, label }) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`p-3 rounded-2xl border text-center transition-all ${
                      selectedSize === size
                        ? 'border-brand-600 bg-brand-50/50 text-brand-800 ring-2 ring-brand-500 font-bold'
                        : 'border-slate-200 hover:border-slate-300 text-slate-700'
                    }`}
                  >
                    <span className="block text-sm font-extrabold">{size}</span>
                    <span className="block text-[10px] text-slate-400">{label}</span>
                    <span className="block text-xs font-semibold text-slate-800 mt-1">
                      ₹{calculateBottlePrice(juice.basePrice, size)}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity Counter */}
            <div className="flex items-center justify-between pt-2">
              <div>
                <span className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  2. Daily Bottles
                </span>
                <span className="text-[11px] text-slate-400">Bottles per delivery cycle</span>
              </div>
              <div className="flex items-center gap-3 bg-slate-50 p-1.5 rounded-2xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="font-extrabold text-sm w-6 text-center">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Price Preview & Action Buttons */}
            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <span className="text-xs text-slate-400 font-medium">Subtotal</span>
                <div className="text-2xl font-extrabold text-slate-900">
                  ₹{totalPrice}
                  <span className="text-xs font-normal text-slate-500 ml-1.5">
                    ({quantity} × ₹{unitPrice})
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <Button
                  variant="outline"
                  size="md"
                  onClick={handleAddAndStay}
                  className="flex-1 sm:flex-initial"
                >
                  {addedToast ? 'Added to Box! ✓' : 'Add to Box'}
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  onClick={handleAddAndGoToPlanner}
                  icon={CalendarCheck}
                  className="flex-1 sm:flex-initial"
                >
                  Configure Plan
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JuiceDetails;
