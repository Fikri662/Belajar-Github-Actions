import { describe, expect, test } from "bun:test";
import { isValidProduct, total } from "../src/product";

describe("Product logic", () => {
	test("menghitung total harga dengan benar", () => {
		expect(total(150000, 2)).toBe(300000);
	});

	test("memvalidasi data produk yang benar", () => {
		expect(isValidProduct("Keyboard", 150000)).toBe(true);
	});

	test("menolak harga produk bernilai negatif", () => {
		expect(isValidProduct("Mouse", -5000)).toBe(false);
	});
});
