import React, { useState, useEffect } from 'react';
import { useInvoice } from '../context/InvoiceContext';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatDate } from '../utils/format';
import { downloadInvoicePDF, downloadInvoiceImage, getInvoicePDFBlob } from '../utils/pdf';
import { api } from '../utils/api';
import {
  Plus,
  Loader2,
  Eye,
  Edit,
  Trash2,
  Download,
  AlertTriangle,
  Box as BoxIcon,
  Search,
  MoreVertical
} from 'lucide-react';
import Button from '../components/Button';
import Modal from '../components/Modal';
import Input from '../components/Input';

const WhatsAppIcon = ({ className = "w-4 h-4" }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.458 5.704 1.459h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

export default function History({ onNavigate }) {
  const { user } = useAuth();
  const {
    history,
    historyLoading,
    loadHistory,
    resetInvoice,
    loadInvoiceToEdit,
    deleteInvoice,
    updateInvoiceStatus
  } = useInvoice();

  const { showToast } = useToast();

  const [viewingInvoice, setViewingInvoice] = useState(null);
  const [deletingInvoiceNum, setDeletingInvoiceNum] = useState(null);
  const [downloading, setDownloading] = useState(false);
  const [downloadingJPG, setDownloadingJPG] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [statusUpdatingNum, setStatusUpdatingNum] = useState(null);
  const [waPromptInvoice, setWaPromptInvoice] = useState(null);
  const [waInputNumber, setWaInputNumber] = useState('');
  const [isSavingWA, setIsSavingWA] = useState(false);
  const [pdfGeneratingInvoice, setPdfGeneratingInvoice] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDropdownNum, setActiveDropdownNum] = useState(null);

  useEffect(() => {
    loadHistory();
  }, []);

  useEffect(() => {
    const handleOutsideClick = () => {
      setActiveDropdownNum(null);
    };
    document.addEventListener('click', handleOutsideClick);
    return () => {
      document.removeEventListener('click', handleOutsideClick);
    };
  }, []);

  const handleDropdownToggle = (invoiceNumber, e) => {
    e.stopPropagation();
    setActiveDropdownNum(activeDropdownNum === invoiceNumber ? null : invoiceNumber);
  };

  const filteredHistory = history.filter((inv) => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;

    const invoiceNum = (inv.invoiceNumber || '').toLowerCase();
    const clientName = (inv.clientName || '').toLowerCase();

    return invoiceNum.includes(query) || clientName.includes(query);
  });

  const formatWhatsAppNumber = (num) => {
    if (!num) return '';
    let clean = num.replace(/\D/g, '');
    if (clean.startsWith('0')) {
      clean = '62' + clean.slice(1);
    }
    return clean;
  };

  const isValidWA = (num) => {
    if (!num) return false;
    if (num.includes('@')) return false;
    const clean = num.replace(/\D/g, '');
    return clean.length >= 9 && clean.length <= 15;
  };

  const getWhatsAppMessageText = (inv, user) => {
    const invDetails = getInvoiceData(inv);
    const brandName = user.brandName || user.name || 'Kami';
    const totalStr = formatCurrency(inv.total, invDetails.currency);

    const itemsText = (invDetails.items || [])
      .map((item) => `- ${item.name} (${item.qty}x ${formatCurrency(item.cost, invDetails.currency)})`)
      .join('\n');

    const statusText = inv.isPaid ? 'SUDAH BAYAR' : 'BELUM BAYAR';

    return `Assalamu'alaikum Warahmatullahi Wabarakatuh *${invDetails.billedTo}*,

Berikut adalah tagihan *Invoice ${inv.invoiceNumber}* dari *${brandName}*:
- *Tanggal Terbit*: ${formatDate(invDetails.dateIssued)}
- *Jatuh Tempo*: ${formatDate(invDetails.dueDate)}
- *Total Tagihan*: *${totalStr}*
- *Status*: *${statusText}*

*Rincian Jasa/Barang:*
${itemsText}

Terima kasih atas kepercayaan Anda!`;
  };

  const handleWhatsAppSend = async (inv) => {
    const invDetails = getInvoiceData(inv);
    const clientNumber = invDetails.billedToEmail;

    if (!isValidWA(clientNumber)) {
      setWaPromptInvoice(inv);
      const digitsOnly = clientNumber ? clientNumber.replace(/\D/g, '') : '';
      setWaInputNumber(digitsOnly.startsWith('0') || digitsOnly.startsWith('62') ? digitsOnly : '');
      return;
    }

    setPdfGeneratingInvoice(inv);
    showToast('Menyiapkan berkas JPG Invoice...');

    setTimeout(async () => {
      try {
        await downloadInvoiceImage('hidden-invoice-pdf-generator', inv.invoiceNumber, 'jpg');
        showToast('Gambar JPG berhasil diunduh! Mengalihkan ke WhatsApp...');

        const formatted = formatWhatsAppNumber(clientNumber);
        const text = `Assalamu'alaikum Warahmatullahi Wabarakatuh *${invDetails.billedTo}*.

Terima kasih sudah berbelanja di ${user.brandName || user.name} 🙂. Berikut adalah tagihan *${inv.invoiceNumber}* dari *${user.name}* sebesar *${formatCurrency(inv.total, invDetails.currency)}* dan kami kirimkan juga Invoice nya. 

Salam, 
${user.brandName || user.name}`;

        const url = `https://wa.me/${formatted}?text=${encodeURIComponent(text)}`;
        window.open(url, '_blank');
      } catch (err) {
        showToast('Gagal mengunduh gambar JPG: ' + err.message, true);
      } finally {
        setPdfGeneratingInvoice(null);
      }
    }, 600);
  };

  const handleSaveWAAndSend = async () => {
    if (!waPromptInvoice) return;
    if (!isValidWA(waInputNumber)) {
      showToast('Silakan masukkan nomor WhatsApp yang valid (minimal 9 digit).', true);
      return;
    }

    setIsSavingWA(true);
    try {
      const invDetails = getInvoiceData(waPromptInvoice);
      const payload = {
        ...invDetails,
        billedToEmail: waInputNumber
      };

      const res = await api.saveInvoice(user.email, JSON.stringify(payload));
      if (res.success) {
        showToast('Nomor WhatsApp berhasil disimpan ke invoice.');
        loadHistory();

        const targetInv = {
          ...waPromptInvoice,
          dataJSON: JSON.stringify(payload)
        };

        setPdfGeneratingInvoice(targetInv);
        setWaPromptInvoice(null);
        setWaInputNumber('');

        showToast('Menyiapkan berkas JPG Invoice...');

        setTimeout(async () => {
          try {
            await downloadInvoiceImage('hidden-invoice-pdf-generator', targetInv.invoiceNumber, 'jpg');
            showToast('Gambar JPG berhasil diunduh! Mengalihkan ke WhatsApp...');

            const formatted = formatWhatsAppNumber(waInputNumber);
            const text = `Assalamu'alaikum Warahmatullahi Wabarakatuh *${invDetails.billedTo}*.

Terima kasih sudah berbelanja di ${user.brandName || user.name} 🙂. Berikut adalah tagihan *${targetInv.invoiceNumber}* dari *${user.name}* sebesar *${formatCurrency(targetInv.total, invDetails.currency)}* dan kami kirimkan juga Invoice nya. 

Salam, 
${user.brandName || user.name}`;

            const url = `https://wa.me/${formatted}?text=${encodeURIComponent(text)}`;
            window.open(url, '_blank');
          } catch (err) {
            showToast('Gagal mengunduh gambar JPG: ' + err.message, true);
          } finally {
            setPdfGeneratingInvoice(null);
          }
        }, 600);
      } else {
        showToast('Gagal menyimpan nomor WhatsApp.', true);
      }
    } catch (e) {
      showToast('Terjadi kesalahan.', true);
    } finally {
      setIsSavingWA(false);
    }
  };

  const handleToggleStatus = async (invoiceNumber, isPaid) => {
    setStatusUpdatingNum(invoiceNumber);
    try {
      const res = await updateInvoiceStatus(invoiceNumber, isPaid);
      if (res.success) {
        showToast(`Status pembayaran ${invoiceNumber} diubah menjadi ${isPaid ? 'Sudah Bayar' : 'Belum Bayar'}.`);
      } else {
        showToast(res.message || 'Gagal mengubah status pembayaran.', true);
      }
    } catch (e) {
      showToast('Gagal memperbarui status.', true);
    } finally {
      setStatusUpdatingNum(null);
    }
  };

  const handleCreateNew = () => {
    resetInvoice();
    onNavigate('dashboard');
  };

  const handleEdit = (inv) => {
    loadInvoiceToEdit(inv);
    showToast('Invoice dimuat ke editor.');
    onNavigate('dashboard');
  };

  const handleDeleteConfirm = async () => {
    if (!deletingInvoiceNum) return;
    setIsDeleting(true);
    try {
      const res = await deleteInvoice(deletingInvoiceNum);
      if (res.success) {
        showToast(res.message || 'Invoice berhasil dihapus.');
      } else {
        showToast(res.message || 'Gagal menghapus invoice.', true);
      }
    } catch (e) {
      showToast('Terjadi kesalahan.', true);
    } finally {
      setIsDeleting(false);
      setDeletingInvoiceNum(null);
    }
  };

  const handleDownloadViewed = async () => {
    if (!viewingInvoice) return;
    setDownloading(true);
    try {
      const parsed = JSON.parse(viewingInvoice.dataJSON);
      await downloadInvoicePDF('view-invoice-preview', parsed.invoiceNumber);
      showToast('PDF berhasil diunduh!');
    } catch (err) {
      showToast('Gagal mengunduh PDF: ' + err.message, true);
    } finally {
      setDownloading(false);
    }
  };

  const handleDownloadViewedJPG = async () => {
    if (!viewingInvoice) return;
    setDownloadingJPG(true);
    try {
      const parsed = JSON.parse(viewingInvoice.dataJSON);
      await downloadInvoiceImage('view-invoice-preview', parsed.invoiceNumber, 'jpg');
      showToast('Gambar JPG berhasil diunduh!');
    } catch (err) {
      showToast('Gagal mengunduh JPG: ' + err.message, true);
    } finally {
      setDownloadingJPG(false);
    }
  };

  // Safe JSON parse for item list in history
  const getInvoiceData = (inv) => {
    try {
      return JSON.parse(inv.dataJSON);
    } catch (e) {
      return {};
    }
  };

  return (
    <div className="p-6 h-full flex flex-col bg-white">
      {/* Header section */}
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center w-full max-w-5xl mx-auto gap-4 shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Histori Invoice</h1>
          <p className="text-gray-500 text-sm mt-0.5">Daftar semua invoice yang pernah Anda buat.</p>
        </div>
        <Button
          variant="primary"
          onClick={handleCreateNew}
          icon={<Plus className="w-4 h-4" />}
        >
          Buat Baru
        </Button>
      </div>

      {/* Table Card container */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm flex-1 overflow-hidden flex flex-col w-full max-w-5xl mx-auto">
        {/* Search Bar */}
        <div className="p-4 border-b border-gray-100 flex items-center gap-3 bg-white shrink-0">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Cari invoice berdasarkan nomor atau nama klien..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-900 transition"
            />
          </div>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="text-xs font-semibold text-gray-500 hover:text-gray-950 transition-colors py-2 px-1"
            >
              Reset
            </button>
          )}
        </div>

        <div className="overflow-x-auto flex-1 min-h-[350px]">
          <table className="w-full text-left text-sm whitespace-nowrap border-collapse">
            <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 font-semibold sticky top-0 z-10">
              <tr>
                <th className="px-6 py-4">No. Invoice</th>
                <th className="px-6 py-4">Klien</th>
                <th className="px-6 py-4">Tanggal</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Total</th>
                <th className="px-6 py-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {historyLoading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-gray-900" />
                    <span>Memuat data...</span>
                  </td>
                </tr>
              ) : filteredHistory.length > 0 ? (
                filteredHistory.map((inv) => {
                  const invDetails = getInvoiceData(inv);
                  return (
                    <tr key={inv.invoiceNumber} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-semibold text-gray-900">{inv.invoiceNumber}</td>
                      <td className="px-6 py-4 text-gray-700">{inv.clientName || '-'}</td>
                      <td className="px-6 py-4 text-gray-500">{formatDate(inv.date)}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => handleToggleStatus(inv.invoiceNumber, !inv.isPaid)}
                            disabled={statusUpdatingNum === inv.invoiceNumber}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed ${inv.isPaid ? 'bg-emerald-500' : 'bg-gray-300'
                              }`}
                            title="Klik untuk mengubah status pembayaran"
                          >
                            <span
                              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${inv.isPaid ? 'translate-x-5' : 'translate-x-0'
                                }`}
                            />
                          </button>
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${inv.isPaid
                            ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                            : 'text-amber-700 bg-amber-50 border-amber-200'
                            }`}>
                            {inv.isPaid ? 'Sudah Bayar' : 'Belum Bayar'}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-semibold text-gray-900">
                        {formatCurrency(inv.total, invDetails.currency)}
                      </td>
                      <td className="px-6 py-4 text-center relative overflow-visible">
                        <div className="flex items-center justify-center">
                          <button
                            onClick={(e) => handleDropdownToggle(inv.invoiceNumber, e)}
                            className="text-gray-500 hover:text-gray-900 hover:bg-gray-100 p-2.5 rounded-full transition-colors flex items-center justify-center w-11 h-11"
                            title="Pilihan Aksi"
                          >
                            <MoreVertical className="w-5 h-5" />
                          </button>

                          {activeDropdownNum === inv.invoiceNumber && (
                            <div className="absolute right-6 top-11 w-56 bg-white border border-gray-200 rounded-xl shadow-xl z-50 py-1 divide-y divide-gray-100 overflow-hidden text-left animate-fade-in">
                              <button
                                onClick={() => {
                                  setActiveDropdownNum(null);
                                  handleWhatsAppSend(inv);
                                }}
                                className="w-full flex items-center gap-3 px-4 py-3.5 text-sm text-emerald-700 hover:bg-emerald-50 transition-colors font-semibold"
                              >
                                <WhatsAppIcon className="w-5 h-5 shrink-0" />
                                <span>Followup Whatsapp</span>
                              </button>
                              <button
                                onClick={() => {
                                  setActiveDropdownNum(null);
                                  setViewingInvoice(inv);
                                }}
                                className="w-full flex items-center gap-3 px-4 py-3.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors font-medium"
                              >
                                <Eye className="w-5 h-5 text-gray-400 shrink-0" />
                                <span>Lihat Detail</span>
                              </button>
                              <button
                                onClick={() => {
                                  setActiveDropdownNum(null);
                                  handleEdit(inv);
                                }}
                                className="w-full flex items-center gap-3 px-4 py-3.5 text-sm text-blue-700 hover:bg-blue-50 transition-colors font-medium"
                              >
                                <Edit className="w-5 h-5 text-blue-500 shrink-0" />
                                <span>Edit Invoice</span>
                              </button>
                              <button
                                onClick={() => {
                                  setActiveDropdownNum(null);
                                  setDeletingInvoiceNum(inv.invoiceNumber);
                                }}
                                className="w-full flex items-center gap-3 px-4 py-3.5 text-sm text-red-700 hover:bg-red-50 transition-colors font-semibold"
                              >
                                <Trash2 className="w-5 h-5 text-red-500 shrink-0" />
                                <span>Hapus Invoice</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-16 text-center text-gray-500">
                    {history.length > 0
                      ? 'Tidak ditemukan invoice yang cocok dengan kata kunci pencarian Anda.'
                      : 'Belum ada histori invoice. Silakan buat invoice baru terlebih dahulu.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* DETAIL MODAL */}
      <Modal
        isOpen={!!viewingInvoice}
        onClose={() => setViewingInvoice(null)}
        title={`Detail Invoice ${viewingInvoice?.invoiceNumber || ''}`}
        footer={
          <>
            <Button variant="outline" onClick={() => setViewingInvoice(null)}>
              Tutup
            </Button>
            <Button
              variant="outline"
              onClick={() => handleWhatsAppSend(viewingInvoice)}
              className="border-emerald-200 text-emerald-600 hover:bg-emerald-50"
              icon={<WhatsAppIcon className="w-4 h-4" />}
            >
              Kirim WA
            </Button>
            <Button
              variant="outline"
              onClick={handleDownloadViewedJPG}
              loading={downloadingJPG}
              icon={<Download className="w-4 h-4" />}
            >
              Unduh JPG
            </Button>
            <Button
              variant="primary"
              onClick={handleDownloadViewed}
              loading={downloading}
              icon={<Download className="w-4 h-4" />}
            >
              Unduh PDF
            </Button>
          </>
        }
      >
        {viewingInvoice && (
          <div className="bg-gray-100 p-2 md:p-6 rounded-xl overflow-x-auto flex justify-center">
            {/* Embedded Invoice Preview */}
            <div
              id="view-invoice-preview"
              className="bg-white w-full max-w-[210mm] min-h-[297mm] p-6 md:p-12 text-xs md:text-sm text-gray-800 flex flex-col justify-between shadow-lg rounded-sm relative shrink-0"
            >
              <div>
                {/* Header */}
                <div className="flex justify-between items-start mb-12">
                  <div>
                    <h1 className="text-4xl font-bold text-gray-900 tracking-tight mb-2">Invoice.</h1>
                    <div className="text-sm text-gray-500 flex gap-8 mt-4">
                      <div>
                        <span className="font-semibold text-gray-700">Nomor Invoice</span>
                        <br />
                        {getInvoiceData(viewingInvoice).invoiceNumber}
                      </div>
                      <div>
                        <span className="font-semibold text-gray-700">Status</span>
                        <br />
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border mt-0.5 ${viewingInvoice?.isPaid
                          ? 'bg-green-50 text-green-700 border-green-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}>
                          {viewingInvoice?.isPaid ? 'Sudah Bayar' : 'Belum Bayar'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    {user.logoUrl ? (
                      <img
                        src={user.logoUrl}
                        alt="Logo Brand"
                        className="h-32 w-auto mb-2 ml-auto rounded object-contain max-w-[150px]"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-gray-900 text-white rounded-lg flex items-center justify-center ml-auto mb-2">
                        <BoxIcon className="w-6 h-6" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Billed info */}
                <div className='border-gray-100 border rounded-md p-4 mb-6'>
                  <div className="grid grid-cols-2 gap-8 mb-8">
                    <div>
                      <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Ditagih oleh:</h3>
                      <p className="font-bold text-gray-900">{user.brandName || user.name}</p>
                      <p className="text-gray-500 mt-1">{user.email}</p>
                      {user.waNumber && <p className="text-gray-500 mt-0.5">{user.waNumber}</p>}
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Ditagihkan kepada:</h3>
                      <p className="font-bold text-gray-900">{getInvoiceData(viewingInvoice).billedTo || '-'}</p>
                      {getInvoiceData(viewingInvoice).billedToEmail && (
                        <p className="text-gray-500 mt-1">{getInvoiceData(viewingInvoice).billedToEmail}</p>
                      )}
                      <p className="text-gray-500 mt-1 max-w-[200px] whitespace-pre-wrap">
                        {getInvoiceData(viewingInvoice).address || '-'}
                      </p>
                    </div>
                  </div>

                  {/* Dates */}
                  <div className="grid grid-cols-2 gap-8 border-gray-100">
                    <div>
                      <p className="text-xs text-gray-400 font-semibold mb-1">Tanggal Diterbitkan:</p>
                      <p className="font-medium">{formatDate(getInvoiceData(viewingInvoice).dateIssued)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 font-semibold mb-1">Jatuh Tempo:</p>
                      <p className="font-medium">{formatDate(getInvoiceData(viewingInvoice).dueDate)}</p>
                    </div>
                  </div>
                </div>

                <div className='border-gray-100 border rounded-md p-4 mb-6'>
                  {/* Items */}
                  <table className="w-full text-left mb-8">
                    <thead className="border-b border-gray-200">
                      <tr>
                        <th className="py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Barang / Jasa</th>
                        <th className="py-3 text-xs font-bold text-gray-400 uppercase tracking-wider text-center">Jml</th>
                        <th className="py-3 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Harga</th>
                        <th className="py-3 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {(getInvoiceData(viewingInvoice).items || []).map((item) => (
                        <tr key={item.id}>
                          <td className="py-4 font-medium text-gray-900">{item.name || '-'}</td>
                          <td className="py-4 text-center text-gray-600">{item.qty}</td>
                          <td className="py-4 text-right text-gray-600">
                            {formatCurrency(item.cost || 0, getInvoiceData(viewingInvoice).currency)}
                          </td>
                          <td className="py-4 text-right font-medium text-gray-900">
                            {formatCurrency(item.total || 0, getInvoiceData(viewingInvoice).currency)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Calculations and Summary Block */}
                <div className="flex justify-end mb-8">
                  {/* Right Side: Totals */}
                  <div className="w-64 space-y-3">
                    <div className="flex justify-between text-gray-500 text-sm">
                      <span>Subtotal</span>
                      <span>
                        {formatCurrency(
                          (getInvoiceData(viewingInvoice).items || []).reduce((sum, i) => sum + (i.total || 0), 0),
                          getInvoiceData(viewingInvoice).currency
                        )}
                      </span>
                    </div>
                    {parseFloat(getInvoiceData(viewingInvoice).taxRate) > 0 && (
                      <div className="flex justify-between text-gray-500 text-sm">
                        <span>Pajak ({getInvoiceData(viewingInvoice).taxRate}%)</span>
                        <span>
                          {formatCurrency(
                            (getInvoiceData(viewingInvoice).items || []).reduce((sum, i) => sum + (i.total || 0), 0) *
                            ((parseFloat(getInvoiceData(viewingInvoice).taxRate) || 0) / 100),
                            getInvoiceData(viewingInvoice).currency
                          )}
                        </span>
                      </div>
                    )}
                    {parseFloat(getInvoiceData(viewingInvoice).discount) > 0 && (
                      <div className="flex justify-between text-gray-500 text-sm">
                        <span>Diskon</span>
                        <span>-{formatCurrency(getInvoiceData(viewingInvoice).discount, getInvoiceData(viewingInvoice).currency)}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-bold text-lg pt-3 border-t border-gray-200 text-gray-900">
                      <span>TOTAL</span>
                      <span>{formatCurrency(getInvoiceData(viewingInvoice).total, getInvoiceData(viewingInvoice).currency)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Section */}
              <div className="mt-auto pt-6">
                {/* Left Bottom Bank Info */}
                {user.bankName && user.bankAccount && (
                  <div className="text-xs md:text-sm text-gray-500 text-left mb-6 space-y-1">
                    <p className="font-bold text-gray-700 uppercase tracking-wider mb-1.5 text-[10px]">Informasi Pembayaran:</p>
                    <p><span className="text-gray-400 font-medium">Bank:</span> <span className="font-semibold text-gray-800">{user.bankName}</span></p>
                    <p><span className="text-gray-400 font-medium">No. Rek:</span> <span className="font-mono font-semibold text-gray-800">{user.bankAccount}</span></p>
                    <p><span className="text-gray-400 font-medium">A.N:</span> <span className="font-semibold text-gray-800">{user.bankBeneficiary || user.brandName || user.name}</span></p>
                  </div>
                )}

                {/* Print Page Footer */}
                <div className="text-center text-xs text-gray-400 mt-6">
                  Terima kasih atas kepercayaan Anda. Kami menantikan kerja sama selanjutnya dengan Anda.
                </div>
              </div>
            </div >
          </div >
        )
        }
      </Modal >

      {/* CONFIRM DELETE MODAL */}
      < Modal
        isOpen={!!deletingInvoiceNum}
        onClose={() => setDeletingInvoiceNum(null)}
        title="Konfirmasi Penghapusan"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeletingInvoiceNum(null)}>
              Batal
            </Button>
            <Button
              variant="danger"
              onClick={handleDeleteConfirm}
              loading={isDeleting}
            >
              Hapus
            </Button>
          </>
        }
      >
        <div className="flex items-center gap-3">
          <div className="bg-red-50 p-3 rounded-full text-red-600 shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">Hapus Invoice {deletingInvoiceNum}?</p>
            <p className="text-sm text-gray-500 mt-1">
              Tindakan ini tidak dapat dibatalkan. Invoice ini akan dihapus secara permanen dari histori Anda.
            </p>
          </div>
        </div>
      </Modal >

      {/* WHATSAPP PROMPT MODAL */}
      < Modal
        isOpen={!!waPromptInvoice}
        onClose={() => {
          setWaPromptInvoice(null);
          setWaInputNumber('');
        }}
        title="Kirim ke WhatsApp"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => {
                setWaPromptInvoice(null);
                setWaInputNumber('');
              }}
            >
              Batal
            </Button>
            <Button
              variant="primary"
              onClick={handleSaveWAAndSend}
              loading={isSavingWA}
              icon={<WhatsAppIcon className="w-4 h-4" />}
            >
              Simpan & Kirim
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="bg-emerald-50 text-emerald-800 p-4 rounded-xl text-sm flex gap-3">
            <WhatsAppIcon className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-emerald-950">Masukkan Nomor WhatsApp Klien</p>
              <p className="text-xs text-emerald-700 mt-1">
                Data email/telepon di invoice ini belum berupa nomor WhatsApp valid. Silakan masukkan nomor WhatsApp klien yang aktif di bawah ini. Sistem akan menyimpannya ke invoice dan membuka chat WhatsApp secara otomatis.
              </p>
            </div>
          </div>

          <Input
            label="Nomor WhatsApp Klien"
            id="wa-client-input"
            placeholder="Contoh: 08123456789 atau 628123456789"
            value={waInputNumber}
            onChange={(e) => setWaInputNumber(e.target.value)}
          />
        </div>
      </Modal >

      {/* HIDDEN INVOICE PDF GENERATOR FOR WHATSAPP */}
      {
        pdfGeneratingInvoice && (
          <div style={{ position: 'absolute', left: '-9999px', top: '-9999px', zIndex: -100 }}>
            <div
              id="hidden-invoice-pdf-generator"
              className="bg-white w-[210mm] min-h-[297mm] p-12 text-sm text-gray-800 flex flex-col justify-between"
            >
              <div>
                {/* Header */}
                <div className="flex justify-between items-start mb-12">
                  <div>
                    <h1 className="text-4xl font-bold text-gray-900 tracking-tight mb-2">INVOICE</h1>
                    <div className="text-sm text-gray-500 flex gap-8 mt-4">
                      <div>
                        <span className="font-semibold text-gray-700">Nomor Invoice</span>
                        <br />
                        {getInvoiceData(pdfGeneratingInvoice).invoiceNumber}
                      </div>
                      <div>
                        <span className="font-semibold text-gray-700">Status</span>
                        <br />
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border mt-0.5 ${pdfGeneratingInvoice.isPaid
                          ? 'bg-green-50 text-green-700 border-green-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}>
                          {pdfGeneratingInvoice.isPaid ? 'Sudah Bayar' : 'Belum Bayar'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    {user.logoUrl ? (
                      <img
                        src={user.logoUrl}
                        alt="Logo Brand"
                        className="h-12 w-auto mb-2 ml-auto rounded object-contain max-w-[150px]"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-gray-900 text-white rounded-lg flex items-center justify-center ml-auto mb-2">
                        <BoxIcon className="w-6 h-6" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Billed info */}
                <div className="grid grid-cols-2 gap-8 mb-12">
                  <div>
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Ditagih oleh:</h3>
                    <p className="font-bold text-gray-900">{user.brandName || user.name}</p>
                    <p className="text-gray-500 mt-1">{user.email}</p>
                    {user.waNumber && <p className="text-gray-500 mt-0.5">{user.waNumber}</p>}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Ditagihkan kepada:</h3>
                    <p className="font-bold text-gray-900">{getInvoiceData(pdfGeneratingInvoice).billedTo || '-'}</p>
                    {getInvoiceData(pdfGeneratingInvoice).billedToEmail && (
                      <p className="text-gray-500 mt-1">{getInvoiceData(pdfGeneratingInvoice).billedToEmail}</p>
                    )}
                    <p className="text-gray-500 mt-1 max-w-[200px] whitespace-pre-wrap">
                      {getInvoiceData(pdfGeneratingInvoice).address || '-'}
                    </p>
                  </div>
                </div>

                {/* Dates */}
                <div className="grid grid-cols-2 gap-8 mb-10 pb-6 border-b border-gray-100">
                  <div>
                    <p className="text-xs text-gray-400 font-semibold mb-1">Tanggal Diterbitkan:</p>
                    <p className="font-medium">{formatDate(getInvoiceData(pdfGeneratingInvoice).dateIssued)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-semibold mb-1">Jatuh Tempo:</p>
                    <p className="font-medium">{formatDate(getInvoiceData(pdfGeneratingInvoice).dueDate)}</p>
                  </div>
                </div>

                {/* Items */}
                <table className="w-full text-left mb-8">
                  <thead className="border-b border-gray-200">
                    <tr>
                      <th className="py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Barang / Jasa</th>
                      <th className="py-3 text-xs font-bold text-gray-400 uppercase tracking-wider text-center">Jml</th>
                      <th className="py-3 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Harga</th>
                      <th className="py-3 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {(getInvoiceData(pdfGeneratingInvoice).items || []).map((item) => (
                      <tr key={item.id}>
                        <td className="py-4 font-medium text-gray-900">{item.name || '-'}</td>
                        <td className="py-4 text-center text-gray-600">{item.qty}</td>
                        <td className="py-4 text-right text-gray-600">
                          {formatCurrency(item.cost || 0, getInvoiceData(pdfGeneratingInvoice).currency)}
                        </td>
                        <td className="py-4 text-right font-medium text-gray-900">
                          {formatCurrency(item.total || 0, getInvoiceData(pdfGeneratingInvoice).currency)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Calculations and Summary Block */}
                <div className="flex justify-end mb-8">
                  {/* Right Side: Totals */}
                  <div className="w-64 space-y-3">
                    <div className="flex justify-between text-gray-500 text-sm">
                      <span>Subtotal</span>
                      <span>
                        {formatCurrency(
                          (getInvoiceData(pdfGeneratingInvoice).items || []).reduce((sum, i) => sum + (i.total || 0), 0),
                          getInvoiceData(pdfGeneratingInvoice).currency
                        )}
                      </span>
                    </div>
                    {parseFloat(getInvoiceData(pdfGeneratingInvoice).taxRate) > 0 && (
                      <div className="flex justify-between text-gray-500 text-sm">
                        <span>Pajak ({getInvoiceData(pdfGeneratingInvoice).taxRate}%)</span>
                        <span>
                          {formatCurrency(
                            (getInvoiceData(pdfGeneratingInvoice).items || []).reduce((sum, i) => sum + (i.total || 0), 0) *
                            ((parseFloat(getInvoiceData(pdfGeneratingInvoice).taxRate) || 0) / 100),
                            getInvoiceData(pdfGeneratingInvoice).currency
                          )}
                        </span>
                      </div>
                    )}
                    {parseFloat(getInvoiceData(pdfGeneratingInvoice).discount) > 0 && (
                      <div className="flex justify-between text-gray-500 text-sm">
                        <span>Diskon</span>
                        <span>-{formatCurrency(getInvoiceData(pdfGeneratingInvoice).discount, getInvoiceData(pdfGeneratingInvoice).currency)}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-bold text-lg pt-3 border-t border-gray-200 text-gray-900">
                      <span>TOTAL</span>
                      <span>{formatCurrency(pdfGeneratingInvoice.total, getInvoiceData(pdfGeneratingInvoice).currency)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Section */}
              <div className="mt-auto pt-6">
                {/* Left Bottom Bank Info */}
                {user.bankName && user.bankAccount && (
                  <div className="text-xs md:text-sm text-gray-500 text-left mb-6 space-y-1">
                    <p className="font-bold text-gray-700 uppercase tracking-wider mb-1.5 text-[10px]">Informasi Pembayaran:</p>
                    <p><span className="text-gray-400 font-medium">Bank:</span> <span className="font-semibold text-gray-800">{user.bankName}</span></p>
                    <p><span className="text-gray-400 font-medium">No. Rek:</span> <span className="font-mono font-semibold text-gray-800">{user.bankAccount}</span></p>
                    <p><span className="text-gray-400 font-medium">A.N:</span> <span className="font-semibold text-gray-800">{user.bankBeneficiary || user.brandName || user.name}</span></p>
                  </div>
                )}

                {/* Print Page Footer */}
                <div className="text-center text-xs text-gray-400 mt-6">
                  Terima kasih atas kepercayaan Anda. Kami menantikan kerja sama selanjutnya dengan Anda.
                </div>
              </div>
            </div>
          </div>
        )
      }

    </div >
  );
}
