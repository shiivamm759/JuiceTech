/**
 * Helper functions to convert Supabase PostgreSQL rows (snake_case)
 * into the camelCase objects expected by React components.
 */

export const mapJuiceRow = (row) => ({
  _id: row.id,
  id: row.id,
  name: row.name,
  tagline: row.tagline,
  category: row.category,
  description: row.description,
  basePrice: Number(row.base_price),
  image: row.image,
  ingredients: Array.isArray(row.ingredients) ? row.ingredients : [],
  inStock: row.in_stock,
});

export const mapSubscriptionRow = (row) => ({
  _id: row.id,
  id: row.id,
  user: row.profiles
    ? { name: row.profiles.name, email: row.profiles.email }
    : row.user_id,
  planName: row.plan_name,
  items: row.items || [],
  frequency: row.frequency,
  deliverySlot: row.delivery_slot,
  startDate: row.start_date,
  nextDeliveryDate: row.next_delivery_date,
  monthlyTotal: Number(row.monthly_total),
  discountApplied: Number(row.discount_applied || 10),
  status: row.status,
  createdAt: row.created_at,
});

export const mapOrderRow = (row, idPrefix = 'JT-') => ({
  _id: row.id,
  id: row.id,
  orderId:
    idPrefix +
    (row.id.length > 6 ? row.id.slice(-6).toUpperCase() : row.id.toUpperCase()),
  user: row.profiles
    ? { name: row.profiles.name, email: row.profiles.email }
    : row.user_id,
  subscription: row.subscription_id,
  items: row.items || [],
  deliveryDate: row.delivery_date,
  deliverySlot: row.delivery_slot,
  status: row.status,
  totalAmount: Number(row.total_amount),
  isPaid: Boolean(row.is_paid),
  deliveryAddress: row.delivery_address || {},
  createdAt: row.created_at,
});

export const mapTransactionRow = (row) => ({
  _id: row.id,
  id: row.id,
  transactionId:
    'TXN-' +
    (row.id.length > 6 ? row.id.slice(-6).toUpperCase() : row.id.toUpperCase()),
  user: row.user_id,
  type: row.type,
  amount: Number(row.amount),
  description: row.description,
  status: row.status,
  balanceAfter: Number(row.balance_after),
  createdAt: row.created_at,
});

export const mapTicketRow = (row) => ({
  _id: row.id,
  id: row.id,
  user: row.profiles
    ? { name: row.profiles.name, email: row.profiles.email }
    : row.user_id,
  userId: row.user_id,
  subject: row.subject,
  category: row.category,
  message: row.message,
  status: row.status,
  adminReply: row.admin_reply || '',
  repliedAt: row.replied_at,
  createdAt: row.created_at,
});

export const mapFeedbackRow = (row) => ({
  _id: row.id,
  id: row.id,
  user: row.profiles
    ? { name: row.profiles.name, email: row.profiles.email }
    : row.user_id,
  userId: row.user_id,
  rating: Number(row.rating),
  category: row.category,
  comment: row.comment,
  adminNote: row.admin_note || '',
  createdAt: row.created_at,
});
