export type UserRole =
  | "ADMIN"
  | "MANAGER"
  | "STAFF";

export function canCreateProduct(
  role?: string
) {
  return (
    role === "ADMIN" ||
    role === "MANAGER"
  );
}

export function canEditProduct(
  role?: string
) {
  return (
    role === "ADMIN" ||
    role === "MANAGER"
  );
}

export function canDeleteProduct(
  role?: string
) {
  return role === "ADMIN";
}

export function canImportProducts(
  role?: string
) {
  return role === "ADMIN";
}

export function canExportProducts(
  role?: string
) {
  return (
    role === "ADMIN" ||
    role === "MANAGER" ||
    role === "STAFF"
  );
}