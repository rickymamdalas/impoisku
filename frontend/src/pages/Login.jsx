import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Box, ArrowRight } from 'lucide-react';
import Input from '../components/Input';
import Button from '../components/Button';

export default function Login({ onNavigate }) {
  const { login } = useAuth();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      showToast('Harap isi semua kolom.', true);
      return;
    }

    setLoading(true);
    try {
      const res = await login(email, password);
      if (res.success) {
        showToast('Login berhasil!');
        onNavigate('dashboard');
      } else {
        showToast(res.message || 'Login gagal.', true);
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

        <h2 className="text-2xl font-bold text-gray-900 mb-2">Selamat Datang Kembali</h2>
        <p className="text-gray-500 mb-6 text-sm">Masuk untuk mengelola invoice Anda.</p>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="login-email"
            type="email"
            label="Email"
            placeholder="nama@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            id="login-password"
            type="password"
            label="Kata Sandi"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <div className="flex justify-end text-xs">
            <button
              type="button"
              onClick={() => onNavigate('forgot-password')}
              className="text-gray-500 hover:text-gray-900 transition-colors bg-transparent border-none focus:outline-none"
            >
              Lupa Kata Sandi?
            </button>
          </div>

          <Button
            type="submit"
            id="btn-login"
            loading={loading}
            className="w-full justify-center"
            icon={<ArrowRight className="w-4 h-4" />}
          >
            Masuk
          </Button>
        </form>

        {/* Navigate to Register */}
        <p className="mt-6 text-center text-sm text-gray-500">
          Belum punya akun?{' '}
          <button
            onClick={() => onNavigate('register')}
            className="text-gray-900 font-semibold hover:underline bg-transparent border-none focus:outline-none"
          >
            Daftar
          </button>
        </p>
      </div>
    </div>
  );
}
