-- ========================================================
-- MIGRASI MULTI-SEKOLAH, ISOLASI GURU, KEPEMILIKAN SOAL,
-- & RESET MINGGUAN SISWA UMUM (IDEMPOTENT / AMAN DIJALANKAN ULANG)
-- Tidak menghapus tabel atau data soal yang sudah ada.
-- ========================================================

-- 1. Tabel master sekolah
CREATE TABLE IF NOT EXISTS sekolah (
  id SERIAL PRIMARY KEY,
  nama_sekolah TEXT NOT NULL,
  kode_sekolah TEXT NOT NULL UNIQUE,
  is_public BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO sekolah (nama_sekolah, kode_sekolah, is_public) VALUES
  ('Umum', 'UMUM', TRUE),
  ('SDN Uji Coba', 'SDNUJICOBA_MONSAKUN25', FALSE)
ON CONFLICT (kode_sekolah) DO NOTHING;

-- 2. Relasi guru -> sekolah
ALTER TABLE admin_guru
  ADD COLUMN IF NOT EXISTS sekolah_id INT REFERENCES sekolah(id) ON DELETE RESTRICT;

UPDATE admin_guru
SET sekolah_id = (SELECT id FROM sekolah WHERE kode_sekolah = 'SDNUJICOBA_MONSAKUN25' LIMIT 1)
WHERE sekolah_id IS NULL;

-- 3. Relasi siswa -> sekolah & guru pembimbing
ALTER TABLE siswa
  ADD COLUMN IF NOT EXISTS sekolah_id INT REFERENCES sekolah(id) ON DELETE RESTRICT,
  ADD COLUMN IF NOT EXISTS guru_id INT REFERENCES admin_guru(id) ON DELETE SET NULL;

-- Pindahkan data siswa lama bekas development/tes ke ruang Umum agar sekolah uji coba mulai bersih dari 0
UPDATE siswa
SET
  sekolah_id = (SELECT id FROM sekolah WHERE kode_sekolah = 'UMUM' LIMIT 1),
  guru_id = NULL,
  rombel = 'Umum'
WHERE sekolah_id IS NULL;

-- 4. Kepemilikan soal buatan guru (NULL = 30 soal bawaan sistem)
ALTER TABLE soal
  ADD COLUMN IF NOT EXISTS created_by_guru_id INT REFERENCES admin_guru(id) ON DELETE SET NULL;

-- 5. Periode mingguan pada riwayat_jawaban (PERMANENT untuk siswa sekolah, YYYY-Www untuk siswa Umum)
ALTER TABLE riwayat_jawaban
  ADD COLUMN IF NOT EXISTS periode_minggu TEXT NOT NULL DEFAULT 'PERMANENT';

ALTER TABLE riwayat_jawaban
  DROP CONSTRAINT IF EXISTS uq_siswa_soal_sekali;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'uq_siswa_soal_periode'
  ) THEN
    ALTER TABLE riwayat_jawaban
      ADD CONSTRAINT uq_siswa_soal_periode UNIQUE (siswa_id, soal_id, periode_minggu);
  END IF;
END $$;

-- 6. Indeks performa query isolasi sekolah, guru, soal, dan periode
CREATE INDEX IF NOT EXISTS idx_admin_guru_sekolah
  ON admin_guru (sekolah_id);

CREATE INDEX IF NOT EXISTS idx_siswa_sekolah_guru
  ON siswa (sekolah_id, guru_id);

CREATE INDEX IF NOT EXISTS idx_soal_created_by_guru
  ON soal (created_by_guru_id);

CREATE INDEX IF NOT EXISTS idx_riwayat_siswa_periode
  ON riwayat_jawaban (siswa_id, periode_minggu);

-- 7. Izin akses PostgREST Supabase pada tabel & sequence sekolah + refresh schema cache
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON TABLE public.sekolah TO anon, authenticated, service_role;
GRANT USAGE, SELECT ON SEQUENCE public.sekolah_id_seq TO anon, authenticated, service_role;
NOTIFY pgrst, 'reload schema';
