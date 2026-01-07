# Laravel Backend Routes untuk Transfer

Tambahkan routes berikut di file `routes/api.php`:

```php
// Transfer Routes
Route::middleware('auth:sanctum')->group(function () {
    // Get all users (untuk pilih penerima)
    Route::get('/transfer/users', [TransferController2210045::class, 'getAllUsers']);
    
    // Cari user by email
    Route::post('/transfer/cari-user', [TransferController2210045::class, 'cariUserByEmail']);
    
    // Kirim uang
    Route::post('/transfer/kirim', [TransferController2210045::class, 'kirimUang']);
    
    // Get riwayat transfer
    Route::get('/transfer/riwayat', [TransferController2210045::class, 'getRiwayatTransfer']);
    
    // Get detail transfer by notrans
    Route::get('/transfer/{notrans}', [TransferController2210045::class, 'getDetailTransfer']);
});
```

## PENTING: Update TransferController2210045

**Masalah yang diperbaiki:**
- Controller menggunakan `select('id', 'name', 'email', 'photo')` padahal di database kolom photo adalah `photo2210045`
- Relasi `with()` tidak menyesuaikan nama kolom

**Solusi:**
Gunakan file `TransferController_UPDATED.php` yang sudah diperbaiki. Perubahan utama:
- `select('id', 'name', 'email', 'photo2210045 as photo')` - alias photo2210045 menjadi photo
- Relasi with menggunakan closure untuk select kolom yang benar

## Fitur yang Sudah Dibuat di React Native:

1. **KirimUangScreen** - Screen untuk mengirim uang
   - Cari user by email
   - Pilih user dari daftar
   - Input jumlah dan keterangan
   - Validasi saldo
   - Konfirmasi transfer
   - Support photo2210045 dan photo (backward compatible)

2. **RiwayatTransferScreen** - Screen untuk melihat riwayat transfer
   - Tab transfer keluar
   - Tab transfer masuk
   - Pull to refresh
   - Navigasi ke detail

3. **DetailTransferScreen** - Screen untuk detail transfer
   - Informasi lengkap transaksi
   - Data pengirim dan penerima dengan foto
   - Status transfer

## Navigasi:
- Dari HomeScreen: tombol "Kirim" untuk KirimUangScreen
- Dari HomeScreen: tombol "Riwayat Transfer" untuk RiwayatTransferScreen
- Dari RiwayatTransferScreen: klik item untuk DetailTransferScreen

## Endpoint yang Digunakan:
- `GET /api/transfer/users` - Ambil semua user
- `POST /api/transfer/cari-user` - Cari user by email
- `POST /api/transfer/kirim` - Kirim uang
- `GET /api/transfer/riwayat` - Riwayat transfer
- `GET /api/transfer/{notrans}` - Detail transfer

## Cara Update Backend:
1. Copy isi file `TransferController_UPDATED.php` 
2. Replace ke `app/Http/Controllers/TransferController2210045.php`
3. Routes sudah benar di `routes/api.php`
