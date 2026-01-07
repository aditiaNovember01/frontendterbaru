<?php

namespace App\Http\Controllers;

use App\Models\Transfer2210045;
use App\Models\SaldoUser2210045;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TransferController2210045 extends Controller
{
    /**
     * Get all users untuk pilih penerima transfer
     */
    public function getAllUsers(Request $request)
    {
        $currentUser = $request->user();

        // Get semua user kecuali user yang sedang login
        // ✅ PERBAIKAN: gunakan photo2210045 bukan photo
        $users = User::where('id', '!=', $currentUser->id)
            ->select('id', 'name', 'email', 'photo2210045 as photo')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $users
        ]);
    }

    /**
     * Cari user berdasarkan email untuk transfer
     */
    public function cariUserByEmail(Request $request)
    {
        $request->validate([
            'email_2210045' => 'required|email',
        ]);

        $currentUser = $request->user();

        // ✅ PERBAIKAN: gunakan photo2210045 bukan photo
        $user = User::where('email', $request->email_2210045)
            ->where('id', '!=', $currentUser->id)
            ->select('id', 'name', 'email', 'photo2210045 as photo')
            ->first();

        if (!$user) {
            return response()->json([
                'success' => false,
                'msg' => 'User tidak ditemukan atau tidak dapat transfer ke diri sendiri'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $user
        ]);
    }

    /**
     * Kirim uang ke user lain
     */
    public function kirimUang(Request $request)
    {
        $request->validate([
            'email_penerima_2210045' => 'required|email|exists:users,email',
            'jumlah_2210045' => 'required|numeric|min:1',
            'keterangan_2210045' => 'required|string|max:255',
        ]);

        DB::beginTransaction();

        try {
            $pengirim = $request->user();

            if (!$pengirim) {
                throw new \Exception('User tidak ditemukan atau token invalid');
            }

            // Find penerima by email
            $penerima = User::where('email', $request->email_penerima_2210045)->first();

            if (!$penerima) {
                throw new \Exception('User penerima tidak ditemukan');
            }

            // Check if trying to send to self
            if ($pengirim->id === $penerima->id) {
                throw new \Exception('Tidak dapat mengirim uang ke diri sendiri');
            }

            $jumlahKirim = (float) $request->jumlah_2210045;

            // Get saldo pengirim
            $saldoPengirim = SaldoUser2210045::firstOrCreate(
                ['iduser_2210045' => $pengirim->id],
                ['jumlahsaldo_2210045' => 0]
            );

            // Check if pengirim has sufficient balance
            if ($saldoPengirim->jumlahsaldo_2210045 < $jumlahKirim) {
                throw new \Exception('Saldo tidak mencukupi untuk melakukan transfer');
            }

            // Get saldo penerima
            $saldoPenerima = SaldoUser2210045::firstOrCreate(
                ['iduser_2210045' => $penerima->id],
                ['jumlahsaldo_2210045' => 0]
            );

            // Generate nomor transaksi
            $noTrans = $this->createNoTransaksiTransfer();

            // Create transfer record
            $transfer = Transfer2210045::create([
                'notrans_2210045'      => $noTrans,
                'tanggal_2210045'      => now()->format('Y-m-d'),
                'jumlah_2210045'       => $jumlahKirim,
                'keterangan_2210045'   => $request->keterangan_2210045,
                'pengirim_id_2210045'  => $pengirim->id,
                'penerima_id_2210045'  => $penerima->id,
                'status_2210045'       => 'success',
            ]);

            // Update saldo pengirim (kurangi)
            $saldoSebelumPengirim = $saldoPengirim->jumlahsaldo_2210045;
            $saldoPengirim->jumlahsaldo_2210045 -= $jumlahKirim;
            $saldoPengirim->save();

            // Update saldo penerima (tambah)
            $saldoSebelumPenerima = $saldoPenerima->jumlahsaldo_2210045;
            $saldoPenerima->jumlahsaldo_2210045 += $jumlahKirim;
            $saldoPenerima->save();

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Transfer berhasil dilakukan',
                'data' => [
                    'notrans_2210045' => $noTrans,
                    'pengirim_2210045' => [
                        'id_2210045' => $pengirim->id,
                        'nama_2210045' => $pengirim->name,
                        'email_2210045' => $pengirim->email,
                        'saldo_sebelum_2210045' => $saldoSebelumPengirim,
                        'saldo_sesudah_2210045' => $saldoPengirim->jumlahsaldo_2210045,
                    ],
                    'penerima_2210045' => [
                        'id_2210045' => $penerima->id,
                        'nama_2210045' => $penerima->name,
                        'email_2210045' => $penerima->email,
                        'saldo_sebelum_2210045' => $saldoSebelumPenerima,
                        'saldo_sesudah_2210045' => $saldoPenerima->jumlahsaldo_2210045,
                    ],
                    'jumlah_transfer_2210045' => $jumlahKirim,
                    'keterangan_2210045' => $request->keterangan_2210045,
                    'tanggal_2210045' => now()->format('Y-m-d'),
                ]
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();
            \Log::error('kirimUang error: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'msg' => 'Gagal melakukan transfer: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get riwayat transfer (kirim & terima)
     */
    public function getRiwayatTransfer(Request $request)
    {
        $user = $request->user();

        // ✅ PERBAIKAN: gunakan photo2210045 di relasi
        $transferKeluar = Transfer2210045::where('pengirim_id_2210045', $user->id)
            ->with(['penerima' => function($query) {
                $query->select('id', 'name', 'email', 'photo2210045 as photo');
            }])
            ->orderBy('created_at', 'desc')
            ->get();

        $transferMasuk = Transfer2210045::where('penerima_id_2210045', $user->id)
            ->with(['pengirim' => function($query) {
                $query->select('id', 'name', 'email', 'photo2210045 as photo');
            }])
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'transfer_keluar_2210045' => $transferKeluar,
                'transfer_masuk_2210045' => $transferMasuk,
            ]
        ]);
    }

    /**
     * Get detail transfer by notrans
     */
    public function getDetailTransfer(Request $request, $notrans)
    {
        $user = $request->user();

        // ✅ PERBAIKAN: gunakan photo2210045 di relasi
        $transfer = Transfer2210045::where('notrans_2210045', $notrans)
            ->where(function ($query) use ($user) {
                $query->where('pengirim_id_2210045', $user->id)
                    ->orWhere('penerima_id_2210045', $user->id);
            })
            ->with([
                'pengirim' => function($query) {
                    $query->select('id', 'name', 'email', 'photo2210045 as photo');
                },
                'penerima' => function($query) {
                    $query->select('id', 'name', 'email', 'photo2210045 as photo');
                }
            ])
            ->first();

        if (!$transfer) {
            return response()->json([
                'success' => false,
                'msg' => 'Transfer tidak ditemukan'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $transfer
        ]);
    }

    /**
     * Generate nomor transaksi transfer
     */
    private function createNoTransaksiTransfer()
    {
        $random = rand(10000, 99999);
        $tgl = date('dmY');
        $noTrans = 'TRF' . $tgl . $random;

        // Ensure unique
        $attempts = 0;
        while (Transfer2210045::where('notrans_2210045', $noTrans)->exists() && $attempts < 5) {
            $random = rand(10000, 99999);
            $noTrans = 'TRF' . $tgl . $random;
            $attempts++;
        }

        return $noTrans;
    }
}
