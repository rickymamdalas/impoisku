import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Box, Lock } from 'lucide-react';
import Input from '../components/Input';
import Button from '../components/Button';

export default function ResetPassword({ onNavigate }) {
  const { completePasswordReset } = useAuth();
  const { showToast } = useToast();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password || !confirmPassword) {
      showToast('Harap isi semua kolom.', true);
      return;
    }
    if (password !== confirmPassword) {
      showToast('Konfirmasi kata sandi tidak cocok.', true);
      return;
    }

    setLoading(true);
    try {
      const res = await completePasswordReset(password);
      if (res.success) {
        showToast('Kata sandi Anda berhasil diperbarui! Silakan masuk kembali.');
        onNavigate('login');
      } else {
        showToast(res.message || 'Gagal mengatur ulang kata sandi.', true);
      }
    } catch (err) {
      showToast('Terjadi kesalahan jaringan.', true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex w-full h-full min-h-screen items-center justify-center bg-gray-50 p-4">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 w-full max-w-md animate-fade-in">
        {/* Brand Header */}
        <div className="flex items-center gap-2 mb-8">
          <div className="bg-gray-900 p-1.5 rounded-lg text-white">
            <Box className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold">IMPOISKU</h1>
        </div>

        <h2 className="text-2xl font-bold text-gray-900 mb-2">Reset Kata Sandi</h2>
        <p className="text-gray-500 mb-6 text-sm">
          Masukkan kata sandi baru Anda di bawah ini.
        </p>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="reset-pass"
            type="password"
            label="Kata Sandi Baru"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Input
            id="reset-pass-confirm"
            type="password"
            label="Konfirmasi Kata Sandi"
            placeholder="••••••••"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />

          <Button
            type="submit"
            id="btn-reset-submit"
            loading={loading}
            className="w-full justify-center"
            icon={<Lock className="w-4 h-4" />}
          >
            Perbarui Kata Sandi
          </Button>
        </form>
      </div>
    </div>
  );
}
