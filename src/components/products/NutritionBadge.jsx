import React from 'react';
import { Flame, Zap, Droplets } from 'lucide-react';

/**
 * UNIT II: NUTRITION BADGE
 */
export const NutritionBadge = ({ calories, vitaminC, protein }) => {
  return (
    <div className="flex items-center gap-2 text-[11px] font-medium text-slate-500">
      {calories && (
        <span className="flex items-center gap-1 bg-amber-50 text-amber-800 px-2 py-0.5 rounded-full border border-amber-200/50">
          <Flame className="w-3 h-3 text-amber-500" />
          {calories} kcal
        </span>
      )}
      {vitaminC && (
        <span className="flex items-center gap-1 bg-citrus-50 text-citrus-800 px-2 py-0.5 rounded-full border border-citrus-200/50">
          <Zap className="w-3 h-3 text-citrus-500" />
          {vitaminC} Vit C
        </span>
      )}
      {protein && (
        <span className="flex items-center gap-1 bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-200/50">
          <Droplets className="w-3 h-3 text-emerald-500" />
          {protein} Protein
        </span>
      )}
    </div>
  );
};

export default NutritionBadge;
