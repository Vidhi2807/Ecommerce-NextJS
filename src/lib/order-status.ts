export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type OrderActor = "ADMIN" | "USER";

export interface TransitionRule {
  next: OrderStatus;
  actors: OrderActor[];
  requiresReason: boolean;
  label: string;
  variant: "primary" | "danger" | "warning" | "neutral";
}

export const RETURN_WINDOW_DAYS = 7;

export const ORDER_TRANSITIONS: Record<OrderStatus, TransitionRule[]> = {
  PENDING: [
    {
      next: "CONFIRMED",
      actors: ["ADMIN"],
      requiresReason: false,
      label: "Confirm Order",
      variant: "primary",
    },
    {
      next: "REJECTED",
      actors: ["ADMIN"],
      requiresReason: true,
      label: "Reject Order",
      variant: "danger",
    },
    {
      next: "CANCELLED",
      actors: ["USER", "ADMIN"],
      requiresReason: true,
      label: "Cancel Order",
      variant: "danger",
    },
  ],
  CONFIRMED: [
    {
      next: "SHIPPED",
      actors: ["ADMIN"],
      requiresReason: false,
      label: "Mark as Shipped",
      variant: "primary",
    },
    {
      next: "REJECTED",
      actors: ["ADMIN"],
      requiresReason: true,
      label: "Reject Order",
      variant: "danger",
    },
    {
      next: "CANCELLED",
      actors: ["USER", "ADMIN"],
      requiresReason: true,
      label: "Cancel Order",
      variant: "danger",
    },
  ],
  SHIPPED: [
    {
      next: "DELIVERED",
      actors: ["ADMIN"],
      requiresReason: false,
      label: "Mark as Delivered",
      variant: "primary",
    },
  ],
  DELIVERED: [
    {
      next: "RETURN_REQUESTED",
      actors: ["USER"],
      requiresReason: true,
      label: "Request Return",
      variant: "warning",
    },
  ],
  CANCELLED: [],
  REJECTED: [],
  RETURN_REQUESTED: [
    {
      next: "RETURNED",
      actors: ["ADMIN"],
      requiresReason: true,
      label: "Approve Return",
      variant: "primary",
    },
    {
      next: "RETURN_REJECTED",
      actors: ["ADMIN"],
      requiresReason: true,
      label: "Reject Return",
      variant: "danger",
    },
  ],
  RETURNED: [],
  RETURN_REJECTED: [],
};

export const STATUS_RESTOCK_TARGETS: ReadonlySet<OrderStatus> = new Set([
  "CANCELLED",
  "REJECTED",
  "RETURNED",
]);

export function isWithinReturnWindow(
  deliveredAt?: Date | string | null,
  now: Date = new Date()
): boolean {
  if (!deliveredAt) return false;
  const deliveredDate = new Date(deliveredAt);
  if (Number.isNaN(deliveredDate.getTime())) return false;
  const diffMs = now.getTime() - deliveredDate.getTime();
  return diffMs >= 0 && diffMs <= RETURN_WINDOW_DAYS * 24 * 60 * 60 * 1000;
}

export function getAllowedTransitions(
  currentStatus: OrderStatus,
  actor: OrderActor,
  deliveredAt?: Date | string | null
): TransitionRule[] {
  const rules = ORDER_TRANSITIONS[currentStatus] ?? [];
  return rules.filter((rule) => {
    if (!rule.actors.includes(actor)) return false;
    if (rule.next === "RETURN_REQUESTED") {
      return isWithinReturnWindow(deliveredAt);
    }
    return true;
  });
}

export function canTransitionOrderStatus(
  from: OrderStatus,
  to: OrderStatus,
  actor: OrderActor,
  options?: { deliveredAt?: Date | string | null; reason?: string }
): { allowed: boolean; error?: string; rule?: TransitionRule } {
  const rules = ORDER_TRANSITIONS[from] ?? [];
  const rule = rules.find((r) => r.next === to);

  if (!rule) {
    return {
      allowed: false,
      error: `Invalid order status transition from ${from} to ${to}.`,
    };
  }

  if (!rule.actors.includes(actor)) {
    return {
      allowed: false,
      error: `Role ${actor} is not permitted to transition an order from ${from} to ${to}.`,
    };
  }

  if (to === "RETURN_REQUESTED" && !isWithinReturnWindow(options?.deliveredAt)) {
    return {
      allowed: false,
      error: `Return requests are only allowed within ${RETURN_WINDOW_DAYS} days of delivery.`,
    };
  }

  if (rule.requiresReason && !options?.reason?.trim()) {
    return {
      allowed: false,
      error: `A reason is required when changing status to ${to}.`,
    };
  }

  return { allowed: true, rule };
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; colorClass: string; description: string }
> = {
  PENDING: {
    label: "Pending",
    colorClass: "bg-amber-50 text-amber-700 border-amber-200",
    description: "Order placed and awaiting store confirmation.",
  },
  CONFIRMED: {
    label: "Confirmed",
    colorClass: "bg-sky-50 text-sky-700 border-sky-200",
    description: "Order confirmed and being prepared for dispatch.",
  },
  SHIPPED: {
    label: "Shipped",
    colorClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    description: "Order has been dispatched and is on the way.",
  },
  DELIVERED: {
    label: "Delivered",
    colorClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    description: "Order delivered to your shipping address.",
  },
  CANCELLED: {
    label: "Cancelled",
    colorClass: "bg-slate-100 text-slate-700 border-slate-200",
    description: "Order has been cancelled.",
  },
  REJECTED: {
    label: "Rejected",
    colorClass: "bg-rose-50 text-rose-700 border-rose-200",
    description: "Order was rejected by the store.",
  },
  RETURN_REQUESTED: {
    label: "Return Requested",
    colorClass: "bg-orange-50 text-orange-700 border-orange-200",
    description: "Return request submitted and pending admin review.",
  },
  RETURNED: {
    label: "Returned",
    colorClass: "bg-purple-50 text-purple-700 border-purple-200",
    description: "Return approved and refund recorded.",
  },
  RETURN_REJECTED: {
    label: "Return Rejected",
    colorClass: "bg-rose-50 text-rose-700 border-rose-200",
    description: "Return request was declined after review.",
  },
};
