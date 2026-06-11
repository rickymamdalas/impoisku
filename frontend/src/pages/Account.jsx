import React, { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Image, Save, User, CreditCard } from 'lucide-react';
import Input from '../components/Input';
import Button from '../components/Button';

export default function Account() {
  const { user, updateAccount } = useAuth();
  const { showToast } = useToast();

  const [brandName, setBrandName] = useState(user?.brandName || '');
  const [waNumber, setWaNumber] = useState(user?.waNumber || '');
  const [logoPreview, setLogoPreview] = useState(user?.logoUrl || '');
  const [bankName, setBankName] = useState(user?.bankName || '');
  const [bankAccount, setBankAccount] = useState(user?.bankAccount || '');
  const [bankBeneficiary, setBankBeneficiary] = useState(user?.bankBeneficiary || '');
  const [activeTab, setActiveTab] = useState('profile'); // 'profile' | 'payment'
  const [saving, setSaving] = useState(false);
  
  const fileInputRef = useRef(null);

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate size (max 1MB)
    if (file.size > 1024 * 1024) {
      showToast('Ukuran berkas melebihi batas 1MB.', true);
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      setLogoPreview(ev.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleTriggerUpload = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await updateAccount(
        brandName,
        waNumber,
        logoPreview,
        bankName,
        bankAccount,
        bankBeneficiary
      );
      if (res.success) {
        showToast('Profil berhasil disimpan');
      } else {
        showToast(res.message || 'Gagal menyimpan profil.', true);
      }
    } catch (err) {
      showToast('Terjadi kesalahan saat menyimpan.', true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto w-full bg-white">
      <div className="mb-6 shrink-0">
        <h1 className="text-2xl font-bold text-gray-900">Pengaturan Akun</h1>
        <p className="text-gray-500 text-sm mt-0.5">
          Sesuaikan profil dan detail pembayaran untuk ditampilkan pada invoice.
        </p>
      </div>
      
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <form onSubmit={handleSubmit} className="flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-gray-200 min-h-[420px]">
          
          {/* Sidebar Menu */}
          <div className="w-full md:w-64 p-6 bg-gray-50/50 flex flex-row md:flex-col gap-1 shrink-0 overflow-x-auto whitespace-nowrap md:overflow-visible">
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl transition-all w-full text-left justify-center md:justify-start ${
                activeTab === 'profile'
                  ? 'bg-gray-900 text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <User className="w-4 h-4" />
              Profil Toko
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('payment')}
              className={`flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl transition-all w-full text-left justify-center md:justify-start ${
                activeTab === 'payment'
                  ? 'bg-gray-900 text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <CreditCard className="w-4 h-4" />
              Detail Pembayaran
            </button>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 p-6 md:p-8 flex flex-col justify-between">
            <div>
              {activeTab === 'profile' ? (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-1">Profil Toko / Identitas Brand</h3>
                    <p className="text-xs text-gray-500">Sesuaikan data identitas brand Anda untuk kop surat invoice.</p>
                  </div>
                  
                  {/* Logo Brand Upload */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Logo Brand</label>
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-xl border border-gray-200 overflow-hidden bg-gray-50 flex items-center justify-center shrink-0">
                        {logoPreview ? (
                          <img 
                            src={logoPreview} 
                            alt="Pratinjau Logo" 
                            className="w-full h-full object-cover" 
                          />
                        ) : (
                          <Image className="w-6 h-6 text-gray-300" />
                        )}
                      </div>
                      <div>
                        <input 
                          type="file" 
                          ref={fileInputRef} 
                          accept="image/*" 
                          className="hidden" 
                          onChange={handleLogoChange} 
                        />
                        <Button 
                          type="button"
                          variant="outline" 
                          size="sm" 
                          onClick={handleTriggerUpload}
                        >
                          Upload Foto
                        </Button>
                        <p className="text-xs text-gray-500 mt-1">Format .jpg, .png. Maks 1MB.</p>
                      </div>
                    </div>
                  </div>
                  
                  {/* Brand & WA Meta Fields */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input
                      label="Nama Brand / Perusahaan"
                      id="acc-brand"
                      placeholder="Cth: PT Makmur Jaya"
                      value={brandName}
                      onChange={(e) => setBrandName(e.target.value)}
                    />
                    <Input
                      label="Nomor WhatsApp"
                      id="acc-wa"
                      placeholder="08123456789"
                      value={waNumber}
                      onChange={(e) => setWaNumber(e.target.value)}
                    />
                  </div>

                  {/* User Fields (Disabled / Read-only) */}
                  <div className="space-y-4 pt-4 border-t border-gray-100">
                    <Input
                      label="Nama Pemilik Akun"
                      id="acc-name"
                      value={user?.name || ''}
                      disabled
                    />
                    <Input
                      label="Email Login"
                      id="acc-email"
                      value={user?.email || ''}
                      disabled
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-1">Informasi Rekening Pembayaran</h3>
                    <p className="text-xs text-gray-500">Rekening ini akan dicantumkan di bagian kiri bawah invoice untuk mempermudah klien melakukan pembayaran.</p>
                  </div>
                  
                  <div className="space-y-4">
                    <Input
                      label="Nama Bank"
                      id="acc-bankName"
                      placeholder="Cth: Bank Central Asia (BCA)"
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                    />
                    <Input
                      label="Nomor Rekening"
                      id="acc-bankAccount"
                      placeholder="Cth: 1234567890"
                      value={bankAccount}
                      onChange={(e) => setBankAccount(e.target.value)}
                    />
                    <Input
                      label="Atas Nama"
                      id="acc-bankBeneficiary"
                      placeholder="Cth: John Doe"
                      value={bankBeneficiary}
                      onChange={(e) => setBankBeneficiary(e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Action button */}
            <div className="pt-8 mt-8 border-t border-gray-100 flex justify-end">
              <Button 
                type="submit" 
                id="btn-save-acc" 
                loading={saving}
                icon={<Save className="w-4 h-4" />}
              >
                Simpan Perubahan
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
