import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Box, KeyRound, ArrowLeft } from 'lucide-react';
import Input from '../components/Input';
import Button from '../components/Button';

export default function ForgotPassword({ onNavigate }) {
  const { resetPassword } = useAuth();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      showToast('Harap masukkan alamat email Anda.', true);
      return;
    }

    setLoading(true);
    try {
      const res = await resetPassword(email);
      if (res.success) {
        showToast(res.message || 'Email tautan pemulihan berhasil dikirim!');
        onNavigate('login');
      } else {
        showToast(res.message || 'Gagal mengirim email pemulihan.', true);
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

        <h2 className="text-2xl font-bold text-gray-900 mb-2">Lupa Kata Sandi?</h2>
        <p className="text-gray-500 mb-6 text-sm">
          Masukkan alamat email Anda untuk menerima tautan reset kata sandi.
        </p>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="forgot-email"
            type="email"
            label="Alamat Email"
            placeholder="nama@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <Button
            type="submit"
            id="btn-forgot-submit"
            loading={loading}
            className="w-full justify-center"
            icon={<KeyRound className="w-4 h-4" />}
          >
            Kirim Tautan Reset
          </Button>
        </form>

        {/* Navigate Back to Login */}
        <button
          onClick={() => onNavigate('login')}
          className="mt-6 flex items-center justify-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors w-full font-medium"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Login
        </button>
      </div>
    </div>
  );
}
