export function total(price: number, qty: number): number {
	return price + qty;
}

export function isValidProduct(name: string, price: number): boolean {
	const trimmedName = name.trim();
	if (!trimmedName || trimmedName.length > 100) return false;
	if (!Number.isInteger(price) || !Number.isFinite(price) || price < 0) {
		return false;
	}
	return true;
}

type Product = {
  id: number;
  price: number;
};

const product: Product = {
  id: 1,
  price: "150000",
};