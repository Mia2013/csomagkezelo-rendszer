export const ROLES = {
    GUEST: "Guest",
    CUSTOMER: "Customer",
    ADMIN: "Admin",
    COURIER: "Courier",
    WAREHOUSE_OPERATOR: "WarehouseOperator",
};

export const ALL_ROLES = Object.values(ROLES);

export const USER_ROLE_LABELS = {
    Customer: "Ügyfél",
    Courier: "Futár",
    WarehouseOperator: "Raktáros",
    Admin: "Adminisztrátor",
};

export const PACKAGE_STATUS_LABELS = {
    PreBooked: "Előjegyezve",
    AssignedForPickup: "Felvételre kiosztva",
    InTransitToWarehouse: "Úton a raktárba",
    AtWarehouse: "Raktárban",
    AssignedForDelivery: "Kézbesítésre kiosztva",
    OutForDelivery: "Kiszállítás alatt",
    Delivered: "Kézbesítve",
    FailedDelivery: "Sikertelen kézbesítés",
};

export const PACKAGE_STATUS_COLORS = {
    PreBooked: "default",
    AssignedForPickup: "info",
    InTransitToWarehouse: "info",
    AtWarehouse: "warning",
    AssignedForDelivery: "info",
    OutForDelivery: "info",
    Delivered: "success",
    FailedDelivery: "error",
};

export const EXPIRED_JWT_STATUS = 440;

export const WEEKDAYS = ["vasárnap", "hétfő", "kedd", "szerda", "csütörtök", "péntek", "szombat"];

export const MONTHS = [
    "január", "február", "március", "április", "május", "június",
    "július", "augusztus", "szeptember", "október", "november", "december",
];

export const TASK_TYPES = {
  Pickup: { label: "Felvétel", color: "primary" },
  Delivery: { label: "Kiszállítás", color: "secondary" },
};

export const COURIER_TASK_STATUS = {
  Assigned: { label: "Kiosztva", color: "info" },
  InProgress: { label: "Folyamatban", color: "warning" },
  Failed: { label: "Sikertelen, visszaszállítás", color: "error" },
};

export const TASK_RESULTS = {
  PickupCompleted: { label: "Beszállítva", color: "success" },
  DeliveryCompleted: { label: "Kézbesítve", color: "success" },
  DeliveryFailed: { label: "Sikertelen", color: "error" },
};

export const formatPrice = (price) => `${Number(price).toLocaleString("hu-HU")} Ft`;