export function formatCustomerLabel(customerName: string, sellerName?: string | null): string {
  const firstName = sellerName?.trim().split(/\s+/)[0];
  return firstName ? `${customerName} (${firstName})` : customerName;
}
