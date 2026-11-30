import mongoose from 'mongoose';

/**
 * Juice Schema for JuiceTech
 * Represents raw cold-pressed juices with ingredients, sizes, and pricing.
 */
const juiceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Juice name is required'],
      trim: true,
    },
    tagline: {
      type: String,
      default: '',
    },
    category: {
      type: String,
      required: true,
      enum: ['Detox Greens', 'Immunity Citrus', 'Energy Boosters', 'Pure Fruit', 'Protein & Recovery'],
      default: 'Pure Fruit',
    },
    description: {
      type: String,
      required: true,
    },
    ingredients: [
      {
        type: String,
        trim: true,
      },
    ],
    sizes: [
      {
        volume: { type: String, required: true }, // '250ml', '500ml', '1000ml'
        priceMultiplier: { type: Number, default: 1 }, // 0.8, 1.0, 1.8
      },
    ],
    basePrice: {
      type: Number,
      required: true,
      default: 120, // Base price in INR for 500ml
    },
    image: {
      type: String,
      required: true,
    },
    nutrition: {
      calories: { type: Number, default: 110 },
      carbs: { type: String, default: '24g' },
      protein: { type: String, default: '2g' },
      vitaminC: { type: String, default: '85%' },
      sugar: { type: String, default: '18g' },
    },
    benefits: [
      {
        type: String,
      },
    ],
    inStock: {
      type: Boolean,
      default: true,
    },
    rating: {
      type: Number,
      default: 4.8,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const Juice = mongoose.model('Juice', juiceSchema);
export default Juice;
