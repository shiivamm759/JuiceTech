import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, Plus, Check, Eye } from 'lucide-react';
import Badge from '../common/Badge';
import { calculateBottlePrice } from '../../utils/calculations';
import { usePlanner } from '../../context/PlannerContext';

/**
 * UNIT II & III: JUICE PRODUCT CARD
 * Demonstrates: Component props, local state (useState for selected bottle size),
 * derived pricing, and lifting state up to PlannerContext via addJuiceToPlanner.
 */
export const JuiceCard = ({ juice }) => {
  const [selectedSize, setSelectedSize] = useState('500ml');
  const [justAdded, setJustAdded] = useState(false);
  const { addJuiceToPlanner } = usePlanner();

  // Derived price based on selected size
  const calculatedPrice = calculateBottlePrice(juice.basePrice, selectedSize);

  const handleAddToPlanner = (e) => {
    e.preventDefault();
    addJuiceToPlanner(juice, selectedSize, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  const categoryColorMap = {
    'Detox Greens': 'brand',
    'Immunity Citrus': 'citrus',
    'Energy Boosters': 'amber',
    'Pure Fruit': 'blue',
    'Protein & Recovery': 'purple',
  };

  return (
    <div className="group bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between hover:-translate-y-1">
      <div>
        {/* Image Container with Badges */}
        <div className="relative h-56 w-full overflow-hidden bg-slate-50">
          <img
            src={juice.image}
            alt={juice.name}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300' fill='%23ecfdf5'%3E%3Crect width='400' height='300' fill='%23ecfdf5'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='24' font-weight='bold' fill='%23059669'%3E🍹 Fresh Cold-Pressed%3C/text%3E%3C/svg%3E";
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
            <Link
              to={`/juices/${juice._id}`}
              className="w-full text-center py-2 bg-white/90 backdrop-blur-md rounded-xl text-xs font-semibold text-slate-800 hover:bg-white transition-colors flex items-center justify-center gap-1.5"
            >
              <Eye className="w-3.5 h-3.5" /> View Details & Nutrition
            </Link>
          </div>

          {/* Category Badge */}
          <div className="absolute top-3 left-3">
            <Badge variant={categoryColorMap[juice.category] || 'default'}>
              {juice.category}
            </Badge>
          </div>

          {/* Rating */}
          <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-full text-xs font-bold text-slate-800 flex items-center gap-1 shadow-sm">
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            <span>{juice.rating || 4.8}</span>
          </div>
        </div>

        {/* Content Section */}
        <div className="p-5 space-y-3">
          <div>
            <Link to={`/juices/${juice._id}`}>
              <h3 className="font-bold text-slate-800 text-lg hover:text-brand-600 transition-colors line-clamp-1">
                {juice.name}
              </h3>
            </Link>
            <p className="text-xs text-slate-500 mt-1 line-clamp-2">
              {juice.tagline || juice.description}
            </p>
          </div>

          {/* Ingredients list */}
          <div className="flex flex-wrap gap-1">
            {juice.ingredients?.slice(0, 3).map((ing, idx) => (
              <span
                key={idx}
                className="text-[10px] font-medium bg-slate-50 text-slate-600 px-2 py-0.5 rounded-md border border-slate-100"
              >
                {ing}
              </span>
            ))}
            {juice.ingredients?.length > 3 && (
              <span className="text-[10px] font-semibold text-brand-600 self-center">
                +{juice.ingredients.length - 3} more
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Footer / Size Selector & Add to Planner Action */}
      <div className="p-5 pt-0 border-t border-slate-50 mt-2 space-y-3">
        {/* Size Selection Pills */}
        <div className="flex items-center justify-between text-xs pt-3">
          <span className="text-slate-400 font-medium">Select Size:</span>
          <div className="flex gap-1.5 bg-slate-50 p-1 rounded-xl border border-slate-100">
            {['250ml', '500ml', '1000ml'].map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setSelectedSize(size)}
                className={`px-2 py-0.5 rounded-lg text-[11px] font-medium transition-all ${
                  selectedSize === size
                    ? 'bg-brand-600 text-white font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        {/* Price and Add button */}
        <div className="flex items-center justify-between pt-1">
          <div>
            <span className="text-xs text-slate-400 block font-medium">Daily Price</span>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-extrabold text-slate-900">₹{calculatedPrice}</span>
              <span className="text-[11px] text-slate-400">/{selectedSize}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddToPlanner}
            className={`px-4 py-2 rounded-2xl text-xs font-semibold flex items-center gap-1.5 transition-all duration-200 shadow-sm ${
              justAdded
                ? 'bg-emerald-600 text-white'
                : 'bg-brand-50 text-brand-700 hover:bg-brand-600 hover:text-white border border-brand-200'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" /> Added!
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" /> Add to Planner
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default JuiceCard;
