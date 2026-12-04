# mini-product-service

To install dependencies:

```bash
bun install
```

To run:

```bash
bun run index.ts
```

To type check:

```bash
bun check
```

Run `bun fmt` to format the code.

This project was created using `bun init` in bun v1.4.5. [Bun](https://bun.com) is a fast all-in-one JavaScript runtime.

# Mini Product Service

Mini Product Service adalah aplikasi REST API sederhana yang dibuat menggunakan **Bun** dan **TypeScript**, kemudian dijalankan menggunakan **Docker**.

Proyek ini dibuat sebagai praktik mata kuliah Web Software Tools untuk mempelajari runtime Bun, TypeScript, Docker Image, Docker Container, dan Port Mapping.

## Teknologi yang Digunakan

- **Bun** — Runtime JavaScript dan TypeScript.
- **TypeScript** — Bahasa pemrograman dengan sistem tipe data.
- **Docker** — Platform untuk mengemas dan menjalankan aplikasi dalam container.

## Struktur Proyek

```text
mini-product-service/
├── index.ts
├── package.json
├── bun.lock
├── Dockerfile
├── .dockerignore
└── README.md
```

## Fitur Aplikasi

- Menampilkan daftar produk melalui REST API.
- Menggunakan format respons JSON.
- Menjalankan server pada port 3000.
- Dapat dijalankan menggunakan Bun maupun Docker.

## Endpoint API

| Method | Endpoint    | Keterangan                             |
| ------ | ----------- | -------------------------------------- |
| GET    | `/products` | Menampilkan seluruh produk             |
| GET    | `/`         | Menampilkan pesan Mini Product Service |

### Contoh Respons `/products`

```json
[
	{
		"id": 1,
		"name": "Keyboard",
		"price": 150000
	},
	{
		"id": 2,
		"name": "Mouse",
		"price": 75000
	},
	{
		"id": 3,
		"name": "Monitor",
		"price": 1500000
	}
]
```

## Menjalankan Secara Lokal

Pastikan Bun sudah terinstal.

1. Buka terminal pada folder proyek.
2. Jalankan perintah:

```bash
bun install
```

3. Jalankan aplikasi:

```bash
bun run index.ts
```

4. Buka endpoint berikut di browser:

```text
http://localhost:3000/products
```

## Menjalankan Menggunakan Docker

### 1. Build Docker Image

```bash
docker build -t mini-product-service .
```

### 2. Menjalankan Container

```bash
docker run -d --name mini-product -p 8080:3000 mini-product-service
```

### 3. Memeriksa Container

```bash
docker ps
```

### 4. Mengakses API

Buka browser:

```text
http://localhost:8080/products
```

### 5. Melihat Log Container

```bash
docker logs mini-product
```

### 6. Menghentikan Container

```bash
docker stop mini-product
```

### 7. Menghapus Container

```bash
docker rm mini-product
```

## Port Mapping

Aplikasi berjalan menggunakan port 3000 di dalam container Docker.

Port mapping yang digunakan:

```text
8080:3000
```

Keterangan:

- `8080` merupakan port pada komputer host.
- `3000` merupakan port aplikasi di dalam container.

Dengan demikian, aplikasi dapat diakses melalui `http://localhost:8080/products`.

## Memperbarui Aplikasi

Jika terdapat perubahan pada source code, lakukan build ulang Docker Image agar perubahan masuk ke dalam image terbaru.

```bash
docker stop mini-product
docker rm mini-product
docker build -t mini-product-service .
docker run -d --name mini-product -p 8080:3000 mini-product-service
```

## Kesimpulan

Melalui proyek Mini Product Service, telah dipraktikkan penggunaan Bun dan TypeScript untuk membangun REST API sederhana serta penggunaan Docker untuk membuat image dan menjalankan aplikasi dalam container. Proyek ini juga mempraktikkan port mapping, pemeriksaan container, log aplikasi, dan proses pembaruan image setelah perubahan source code.
