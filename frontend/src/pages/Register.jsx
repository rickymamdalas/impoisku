import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Input from '../components/Input';
import Button from '../components/Button';

export default function Register({ onNavigate }) {
  const { register } = useAuth();
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) {
      showToast('Harap isi semua kolom.', true);
      return;
    }

    setLoading(true);
    try {
      const res = await register(email, password, name);
      if (res.success) {
        showToast('Registrasi sukses. Silakan login.');
        onNavigate('login');
      } else {
        showToast(res.message || 'Registrasi gagal.', true);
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
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Buat Akun</h2>
        <p className="text-gray-500 mb-6 text-sm">Mulai buat invoice profesional Anda.</p>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="reg-name"
            type="text"
            label="Nama Lengkap"
            placeholder="John Doe"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Input
            id="reg-email"
            type="email"
            label="Email"
            placeholder="nama@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            id="reg-password"
            type="password"
            label="Kata Sandi"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <Button
            type="submit"
            id="btn-reg"
            loading={loading}
            className="w-full justify-center"
          >
            Daftar
          </Button>
        </form>

        {/* Navigate to Login */}
        <p className="mt-6 text-center text-sm text-gray-500">
          Sudah punya akun?{' '}
          <button
            onClick={() => onNavigate('login')}
            className="text-gray-900 font-semibold hover:underline bg-transparent border-none focus:outline-none"
          >
            Masuk
          </button>
        </p>
      </div>
    </div>
  );
}
