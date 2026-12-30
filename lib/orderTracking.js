import {
  BsBagCheck,
  BsBagCheckFill,
  BsBoxSeam,
  BsBoxSeamFill,
  BsGeoAlt,
  BsShop,
  BsTruck,
} from "react-icons/bs";

export const ORDERS_STORAGE_KEY = "shopziake-orders";
export const PENDING_ORDER_STORAGE_KEY = "shopziake-pending-order";
export const ORDER_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;
export const ORDER_DAY_MS = 24 * 60 * 60 * 1000;
const CLIENT_SCOPE_STORAGE_KEY = "shopziake-client-scope";

const getClientOrdersKey = () => {
  const clientScope =
    window.localStorage.getItem(CLIENT_SCOPE_STORAGE_KEY) ||
    window.crypto?.randomUUID?.() ||
    `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

  if (!window.localStorage.getItem(CLIENT_SCOPE_STORAGE_KEY)) {
    window.localStorage.setItem(CLIENT_SCOPE_STORAGE_KEY, clientScope);
  }

  const scopedKey = `${ORDERS_STORAGE_KEY}:${clientScope}`;
  if (window.localStorage.getItem(scopedKey) === null) {
    const legacyOrders = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (legacyOrders !== null) {
      window.localStorage.setItem(scopedKey, legacyOrders);
      window.localStorage.removeItem(ORDERS_STORAGE_KEY);
    }
  }

  return scopedKey;
};

export const ORDER_STAGES = [
  {
    title: "Order received",
    shortTitle: "Received",
    description: "We’ve received your order and it’s in the queue.",
    icon: BsBagCheck,
  },
  {
    title: "Being packed",
    shortTitle: "Packing",
    description: "Your picks are being packed with care.",
    icon: BsBoxSeam,
  },
  {
    title: "Packed and ready",
    shortTitle: "Packed",
    description: "Your parcel is sealed and ready for its journey.",
    icon: BsBoxSeamFill,
  },
  {
    title: "On the way",
    shortTitle: "In transit",
    description: "Your order is moving toward its collection point.",
    icon: BsTruck,
  },
  {
    title: "At the collection point",
    shortTitle: "Arrived",
    description: "It has arrived and is being checked in.",
    icon: BsShop,
  },
  {
    title: "Ready for collection",
    shortTitle: "Ready",
    description: "Your order is waiting for you at the collection point.",
    icon: BsGeoAlt,
  },
  {
    title: "Collected — thank you!",
    shortTitle: "Collected",
    description: "That’s a wrap. Thanks for shopping with shopziake.",
    icon: BsBagCheckFill,
  },
];

export const readSavedOrders = () => {
  if (typeof window === "undefined") return [];

  try {
    const savedOrders = JSON.parse(
      window.localStorage.getItem(getClientOrdersKey()) || "[]"
    );
    if (!Array.isArray(savedOrders)) return [];

    return savedOrders.filter(
      (order) =>
        order &&
        typeof order.sessionId === "string" &&
        Number.isFinite(order.createdAt) &&
        Array.isArray(order.items)
    );
  } catch {
    return [];
  }
};

export const writeSavedOrders = (orders) => {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(getClientOrdersKey(), JSON.stringify(orders));
  } catch {
    // Keep the current view usable when browser storage is unavailable.
  }
};

export const getActiveOrders = (orders, now = Date.now()) =>
  orders.filter(
    (order) => now >= order.createdAt && now - order.createdAt < ORDER_LIFETIME_MS
  );

export const getOrderStageIndex = (order, now = Date.now()) =>
  Math.min(
    ORDER_STAGES.length - 1,
    Math.floor(Math.max(0, now - order.createdAt) / ORDER_DAY_MS)
  );

export const saveCompletedOrder = (sessionId, items) => {
  if (typeof window === "undefined" || !sessionId || !items?.length) return;

  const now = Date.now();
  const activeOrders = getActiveOrders(readSavedOrders(), now);
  if (activeOrders.some((order) => order.sessionId === sessionId)) return;

  const total = items.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 0),
    0
  );
  const order = {
    sessionId,
    orderNumber: `SZ-${now.toString(36).toUpperCase()}-${sessionId.slice(-4).toUpperCase()}`,
    createdAt: now,
    total,
    items: items.map((item) => ({
      id: item._id,
      name: item.name,
      price: Number(item.price) || 0,
      quantity: Number(item.quantity) || 0,
      image: item.image || "",
    })),
  };

  writeSavedOrders([...activeOrders, order]);
};
