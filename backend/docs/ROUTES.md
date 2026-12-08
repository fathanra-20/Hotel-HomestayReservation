# ROUTES — Daftar Endpoint API

Semua endpoint memakai prefix `/api`. Respons JSON konsisten:

```json
{ "success": true, "message": "...", "data": {}, "meta": {} }
```

## Publik

| Method | URI | Controller | Middleware | Keterangan |
|---|---|---|---|---|
| POST | `/api/login` | `AuthController@login` | `throttle:login` | Email + password → token Sanctum |
| POST | `/api/register` | `AuthController@register` | `throttle:login` | Registrasi customer |

## Butuh login (`auth:sanctum`)

| Method | URI | Controller | Role | Keterangan |
|---|---|---|---|---|
| GET | `/api/me` | `AuthController@me` | semua | Profil pengguna |
| POST | `/api/logout` | `AuthController@logout` | semua | Revoke token aktif |
| GET | `/api/kamar` | `KamarController@index` | semua | Pagination + `search`, `tipe_kamar`, `status` |
| GET | `/api/kamar/{kamar}` | `KamarController@show` | semua | Detail kamar |
| GET | `/api/tipe-kamar` | `TipeKamarController@index` | semua | Pagination + `search` |
| GET | `/api/tipe-kamar/{tipeKamar}` | `TipeKamarController@show` | semua | Detail tipe |
| GET | `/api/fasilitas` | `FasilitasController@index` | semua | Pagination + `search` |
| GET | `/api/fasilitas/{fasilitas}` | `FasilitasController@show` | semua | Detail fasilitas |

## Butuh login + role `admin`

| Method | URI | Controller | Keterangan |
|---|---|---|---|
| POST | `/api/kamar` | `KamarController@store` | Buat kamar |
| PUT/PATCH | `/api/kamar/{kamar}` | `KamarController@update` | Ubah kamar |
| DELETE | `/api/kamar/{kamar}` | `KamarController@destroy` | Hapus kamar |
| POST | `/api/tipe-kamar` | `TipeKamarController@store` | Buat tipe |
| PUT/PATCH | `/api/tipe-kamar/{tipeKamar}` | `TipeKamarController@update` | Ubah tipe |
| DELETE | `/api/tipe-kamar/{tipeKamar}` | `TipeKamarController@destroy` | Hapus tipe (`409` bila dipakai) |
| POST | `/api/fasilitas` | `FasilitasController@store` | Buat fasilitas |
| PUT/PATCH | `/api/fasilitas/{fasilitas}` | `FasilitasController@update` | Ubah fasilitas / relasi tipe |
| DELETE | `/api/fasilitas/{fasilitas}` | `FasilitasController@destroy` | Hapus fasilitas |

## Status code

| Code | Kapan |
|---|---|
| `200` | Sukses baca/ubah/hapus |
| `201` | Sukses create |
| `401` | Belum login / token tidak valid |
| `403` | Role tidak berhak |
| `404` | Data/endpoint tidak ditemukan |
| `409` | Konflik (tipe kamar masih dipakai) |
| `422` | Validasi gagal / kredensial salah |
| `429` | Terlalu banyak percobaan login |

## Contoh

```bash
# Login
curl -X POST http://localhost:8000/api/login \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password"}'

# Ambil daftar kamar
curl http://localhost:8000/api/kamar?per_page=5 \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <TOKEN>"
```
