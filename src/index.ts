import { SQL } from "bun";

const db = new SQL({
	adapter: "mysql",
	hostname: process.env.DB_HOST,
	port: Number(process.env.DB_PORT),
	database: process.env.DB_NAME,
	username: process.env.DB_USER,
	password: process.env.DB_PASSWORD,
	allowPublicKeyRetrieval: true,
});

// Validasi data produk
async function readProductBody(request: Request) {
	try {
		const body = (await request.json()) as {
			name?: unknown;
			price?: unknown;
		};

		const name = typeof body.name === "string" ? body.name.trim() : "";

		const price = Number(body.price);

		if (
			!name ||
			name.length > 100 ||
			!Number.isInteger(price) ||
			!Number.isFinite(price) ||
			price < 0
		) {
			return null;
		}

		return { name, price };
	} catch {
		return null;
	}
}

// Tampilan Frontend
const html = `
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Mini Product Service</title>

  <style>
    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      padding: 35px 20px;
      background: #f1f5f9;
      color: #1e293b;
      font-family: Arial, sans-serif;
    }

    .container {
      max-width: 950px;
      margin: auto;
    }

    header {
      margin-bottom: 25px;
    }

    header h1 {
      margin-bottom: 8px;
      color: #0f172a;
    }

    header p {
      color: #64748b;
    }

    .card {
      background: white;
      padding: 25px;
      border-radius: 12px;
      margin-bottom: 22px;
      box-shadow: 0 3px 12px rgba(0,0,0,0.05);
    }

    h2 {
      margin-top: 0;
      font-size: 20px;
    }

    .form-group {
      margin-bottom: 16px;
    }

    label {
      display: block;
      margin-bottom: 7px;
      font-weight: bold;
    }

    input {
      width: 100%;
      padding: 12px;
      border: 1px solid #cbd5e1;
      border-radius: 7px;
      font-size: 15px;
    }

    input:focus {
      outline: 2px solid #93c5fd;
      border-color: #2563eb;
    }

    button {
      padding: 10px 15px;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-weight: bold;
    }

    .btn-primary {
      background: #2563eb;
      color: white;
    }

    .btn-edit {
      background: #f59e0b;
      color: white;
      margin-right: 5px;
    }

    .btn-delete {
      background: #dc2626;
      color: white;
    }

    .btn-cancel {
      background: #64748b;
      color: white;
      margin-left: 5px;
    }

    .table-wrapper {
      overflow-x: auto;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      min-width: 550px;
    }

    th, td {
      padding: 14px 12px;
      text-align: left;
      border-bottom: 1px solid #e2e8f0;
    }

    th {
      background: #f8fafc;
      color: #475569;
    }

    .message {
      margin-bottom: 15px;
      font-size: 14px;
    }

    .empty {
      text-align: center;
      color: #64748b;
    }

    footer {
      text-align: center;
      color: #94a3b8;
      margin-top: 25px;
      font-size: 13px;
    }
  </style>
</head>

<body>
  <div class="container">

    <header>
      <h1>Mini Product Service</h1>
      <p>Manajemen data produk menggunakan Bun, TypeScript, dan MySQL.</p>
    </header>

    <section class="card">
      <h2 id="form-title">Tambah Produk</h2>

      <div id="message" class="message"></div>

      <form id="product-form">
        <div class="form-group">
          <label for="name">Nama Produk</label>
          <input
            type="text"
            id="name"
            placeholder="Contoh: Keyboard"
            maxlength="100"
            required
          >
        </div>

        <div class="form-group">
          <label for="price">Harga Produk (Rp)</label>
          <input
            type="number"
            id="price"
            placeholder="Contoh: 150000"
            min="0"
            step="1"
            required
          >
        </div>

        <button type="submit" class="btn-primary" id="submit-button">
          Simpan Produk
        </button>

        <button
          type="button"
          class="btn-cancel"
          id="cancel-button"
          hidden
        >
          Batal Edit
        </button>
      </form>
    </section>

    <section class="card">
      <h2>Daftar Produk</h2>

      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nama Produk</th>
              <th>Harga</th>
              <th>Aksi</th>
            </tr>
          </thead>

          <tbody id="product-list">
            <tr>
              <td colspan="4" class="empty">Memuat data...</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <footer>
      Mini Product Service - Bun + TypeScript + MySQL
    </footer>

  </div>

  <script>
    const form = document.querySelector("#product-form");
    const nameInput = document.querySelector("#name");
    const priceInput = document.querySelector("#price");
    const productList = document.querySelector("#product-list");
    const message = document.querySelector("#message");
    const formTitle = document.querySelector("#form-title");
    const submitButton = document.querySelector("#submit-button");
    const cancelButton = document.querySelector("#cancel-button");

    let editingId = null;

    function showMessage(text, isError = false) {
      message.textContent = text;
      message.style.color = isError ? "#dc2626" : "#16a34a";
    }

    function resetForm() {
      form.reset();
      editingId = null;
      formTitle.textContent = "Tambah Produk";
      submitButton.textContent = "Simpan Produk";
      cancelButton.hidden = true;
    }

    // READ: mengambil semua produk dari API
    async function loadProducts() {
      try {
        const response = await fetch("/products");

        if (!response.ok) {
          throw new Error("Gagal mengambil data produk");
        }

        const products = await response.json();

        productList.replaceChildren();

        if (products.length === 0) {
          const row = document.createElement("tr");
          const cell = document.createElement("td");

          cell.colSpan = 4;
          cell.className = "empty";
          cell.textContent = "Belum ada produk.";

          row.appendChild(cell);
          productList.appendChild(row);
          return;
        }

        products.forEach((product) => {
          const row = document.createElement("tr");

          const idCell = document.createElement("td");
          const nameCell = document.createElement("td");
          const priceCell = document.createElement("td");
          const actionCell = document.createElement("td");

          idCell.textContent = product.id;
          nameCell.textContent = product.name;

          priceCell.textContent = new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            maximumFractionDigits: 0
          }).format(product.price);

          // Tombol EDIT
          const editButton = document.createElement("button");
          editButton.textContent = "Edit";
          editButton.className = "btn-edit";

          editButton.addEventListener("click", () => {
            editingId = product.id;

            nameInput.value = product.name;
            priceInput.value = product.price;

            formTitle.textContent = "Edit Produk";
            submitButton.textContent = "Update Produk";
            cancelButton.hidden = false;

            nameInput.focus();
            window.scrollTo({ top: 0, behavior: "smooth" });
          });

          // Tombol DELETE
          const deleteButton = document.createElement("button");
          deleteButton.textContent = "Hapus";
          deleteButton.className = "btn-delete";

          deleteButton.addEventListener("click", async () => {
            if (!confirm("Yakin ingin menghapus produk ini?")) {
              return;
            }

            try {
              const response = await fetch(
                "/products/" + product.id,
                { method: "DELETE" }
              );

              const result = await response.json();

              if (!response.ok) {
                throw new Error(result.message);
              }

              showMessage("Produk berhasil dihapus.");
              await loadProducts();
            } catch (error) {
              showMessage(error.message, true);
            }
          });

          actionCell.append(editButton, deleteButton);
          row.append(idCell, nameCell, priceCell, actionCell);
          productList.appendChild(row);
        });

      } catch (error) {
        showMessage(error.message, true);
      }
    }

    // CREATE dan UPDATE
    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      const product = {
        name: nameInput.value.trim(),
        price: Number(priceInput.value)
      };

      const isEditing = editingId !== null;

      const url = isEditing
        ? "/products/" + editingId
        : "/products";

      const method = isEditing ? "PUT" : "POST";

      try {
        const response = await fetch(url, {
          method,
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(product)
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message);
        }

        showMessage(
          isEditing
            ? "Produk berhasil diperbarui."
            : "Produk berhasil ditambahkan."
        );

        resetForm();
        await loadProducts();

      } catch (error) {
        showMessage(error.message, true);
      }
    });

    cancelButton.addEventListener("click", resetForm);

    // Menampilkan data saat halaman pertama kali dibuka
    loadProducts();
  </script>
</body>
</html>
`;

Bun.serve({
	hostname: "0.0.0.0",
	port: 3000,

	async fetch(request) {
		const url = new URL(request.url);
		const pathname = url.pathname;
		const method = request.method;

		// FRONTEND
		if (pathname === "/" && method === "GET") {
			return new Response(html, {
				headers: {
					"Content-Type": "text/html; charset=utf-8",
				},
			});
		}

		// READ: mengambil semua produk
		if (pathname === "/products" && method === "GET") {
			try {
				const products = await db`
          SELECT id, name, price
          FROM products
          ORDER BY id
        `;

				return Response.json(products);
			} catch (error) {
				console.error("Gagal mengambil data produk:", error);

				return Response.json(
					{ message: "Gagal mengambil data produk" },
					{ status: 500 },
				);
			}
		}

		// CREATE: menambahkan produk
		if (pathname === "/products" && method === "POST") {
			const product = await readProductBody(request);

			if (!product) {
				return Response.json(
					{ message: "Nama atau harga produk tidak valid" },
					{ status: 400 },
				);
			}

			try {
				await db`
          INSERT INTO products (name, price)
          VALUES (${product.name}, ${product.price})
        `;

				return Response.json(
					{ message: "Produk berhasil ditambahkan" },
					{ status: 201 },
				);
			} catch (error) {
				console.error("Gagal menambahkan produk:", error);

				return Response.json(
					{ message: "Gagal menambahkan produk" },
					{ status: 500 },
				);
			}
		}

		// Mendeteksi URL /products/:id
		const match = pathname.match(/^\/products\/(\d+)$/);

		if (match) {
			const id = Number(match[1]);

			if (!Number.isSafeInteger(id) || id <= 0) {
				return Response.json(
					{ message: "ID produk tidak valid" },
					{ status: 400 },
				);
			}

			// UPDATE: memperbarui produk
			if (method === "PUT") {
				const product = await readProductBody(request);

				if (!product) {
					return Response.json(
						{ message: "Nama atau harga produk tidak valid" },
						{ status: 400 },
					);
				}

				try {
					const existing = await db`
            SELECT id FROM products WHERE id = ${id}
          `;

					if (existing.length === 0) {
						return Response.json(
							{ message: "Produk tidak ditemukan" },
							{ status: 404 },
						);
					}

					await db`
            UPDATE products
            SET name = ${product.name}, price = ${product.price}
            WHERE id = ${id}
          `;

					return Response.json({
						message: "Produk berhasil diperbarui",
					});
				} catch (error) {
					console.error("Gagal memperbarui produk:", error);

					return Response.json(
						{ message: "Gagal memperbarui produk" },
						{ status: 500 },
					);
				}
			}

			// DELETE: menghapus produk
			if (method === "DELETE") {
				try {
					const existing = await db`
            SELECT id FROM products WHERE id = ${id}
          `;

					if (existing.length === 0) {
						return Response.json(
							{ message: "Produk tidak ditemukan" },
							{ status: 404 },
						);
					}

					await db`
            DELETE FROM products WHERE id = ${id}
          `;

					return Response.json({
						message: "Produk berhasil dihapus",
					});
				} catch (error) {
					console.error("Gagal menghapus produk:", error);

					return Response.json(
						{ message: "Gagal menghapus produk" },
						{ status: 500 },
					);
				}
			}
		}

		return Response.json(
			{ message: "Endpoint tidak ditemukan" },
			{ status: 404 },
		);
	},
});

console.log("Mini Product Service berjalan di port 3000");
