import mongoose from 'mongoose';

/**
 * Subscription Schema for JuiceTech
 * Manages recurring customer subscriptions, schedules, frequencies, and statuses.
 */
const subscriptionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    planName: {
      type: String,
      default: 'Custom Wellness Box',
    },
    items: [
      {
        juice: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Juice',
          required: true,
        },
        juiceName: String,
        bottleSize: {
          type: String,
          default: '500ml',
        },
        quantity: {
          type: Number,
          default: 1,
          min: 1,
        },
        unitPrice: {
          type: Number,
          required: true,
        },
      },
    ],
    frequency: {
      type: String,
      enum: ['Daily', 'Alternate Days', 'Mon-Fri Workdays', 'Weekly'],
      default: 'Daily',
    },
    deliverySlot: {
      type: String,
      enum: ['6:00 AM - 8:00 AM', '8:00 AM - 10:00 AM', '5:00 PM - 7:00 PM'],
      default: '6:00 AM - 8:00 AM',
    },
    startDate: {
      type: Date,
      required: true,
      default: Date.now,
    },
    nextDeliveryDate: {
      type: Date,
      default: () => new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
    status: {
      type: String,
      enum: ['active', 'paused', 'cancelled'],
      default: 'active',
    },
    monthlyTotal: {
      type: Number,
      required: true,
    },
    discountApplied: {
      type: Number,
      default: 10, // 10% subscription discount
    },
  },
  {
    timestamps: true,
  }
);

const Subscription = mongoose.model('Subscription', subscriptionSchema);
export default Subscription;
