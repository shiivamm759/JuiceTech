import mongoose from 'mongoose';

/**
 * Order Schema for JuiceTech
 * Represents generated daily/recurring deliveries and one-off shipments.
 */
const orderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      required: true,
      unique: true,
      default: () => 'JT-' + Math.floor(100000 + Math.random() * 900000),
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    subscription: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subscription',
    },
    items: [
      {
        juiceName: String,
        bottleSize: String,
        quantity: Number,
        price: Number,
      },
    ],
    deliveryDate: {
      type: Date,
      required: true,
      default: Date.now,
    },
    deliverySlot: {
      type: String,
      default: '6:00 AM - 8:00 AM',
    },
    status: {
      type: String,
      enum: ['Scheduled', 'Out for Delivery', 'Delivered', 'Cancelled'],
      default: 'Scheduled',
    },
    deliveryAddress: {
      street: String,
      city: String,
      pincode: String,
    },
    totalAmount: {
      type: Number,
      required: true,
    },
    isPaid: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Order = mongoose.model('Order', orderSchema);
export default Order;
