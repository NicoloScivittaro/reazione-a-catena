// Contracts for a future verified inventory/checkout adapter. No payment in this demo.
export interface CartLine {
  sku: string;
  quantity: number;
  unitPriceCents: number;
}
export interface InventoryGateway {
  availability(
    sku: string,
  ): Promise<{ available: boolean; verifiedAt: string }>;
}
export interface CheckoutGateway {
  createCheckout(lines: CartLine[]): Promise<{ url: string }>;
}
export interface ProductRepository<T> {
  list(): Promise<T[]>;
  find(id: string): Promise<T | null>;
}
