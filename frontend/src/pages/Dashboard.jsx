import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useInvoice } from '../context/InvoiceContext';
import { useToast } from '../context/ToastContext';
import { downloadInvoicePDF, downloadInvoiceImage } from '../utils/pdf';
import { formatCurrency, formatDate } from '../utils/format';
import {
  ChevronRight,
  Download,
  Save,
  Plus,
  Trash2,
  Box as BoxIcon
} from 'lucide-react';
import Input from '../components/Input';
import Select from '../components/Select';
import Button from '../components/Button';

export default function Dashboard() {
  const { user } = useAuth();
  const {
    invoiceData,
    updateInvoiceState,
    addInvoiceItem,
    removeInvoiceItem,
    updateItem,
    calculateTotals,
    saveInvoice
  } = useInvoice();

  const { showToast } = useToast();

  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadingJPG, setDownloadingJPG] = useState(false);

  const totals = calculateTotals();
  const curr = invoiceData.currency;

  const currencyPrefix = curr === 'USD' ? '$' : 'Rp';

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await saveInvoice();
      if (res.success) {
        showToast(res.message || 'Invoice berhasil disimpan.');
      } else {
        showToast(res.message || 'Gagal menyimpan invoice.', true);
      }
    } catch (e) {
      showToast('Gagal menyimpan invoice.', true);
    } finally {
      setSaving(false);
    }
  };

  const handleDownload = async (e) => {
    e.preventDefault();
    setDownloading(true);
    try {
      await downloadInvoicePDF('invoice-preview', invoiceData.invoiceNumber);
      showToast('PDF berhasil diunduh!');
    } catch (err) {
      showToast('Gagal mengunduh PDF: ' + err.message, true);
    } finally {
      setDownloading(false);
    }
  };

  const handleDownloadJPG = async (e) => {
    e.preventDefault();
    setDownloadingJPG(true);
    try {
      await downloadInvoiceImage('invoice-preview', invoiceData.invoiceNumber, 'jpg');
      showToast('Gambar JPG berhasil diunduh!');
    } catch (err) {
      showToast('Gagal mengunduh JPG: ' + err.message, true);
    } finally {
      setDownloadingJPG(false);
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Top Header - Desktop Only */}
      <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0 z-10 hidden md:flex shrink-0">
        <div>
          <div className="text-xs text-gray-500 flex items-center gap-1">
            <span>Invoice</span>
            <ChevronRight className="w-3 h-3" />
            <span className="text-gray-900 font-medium">Invoice Baru</span>
          </div>
          <h1 className="text-2xl font-bold mt-1 text-gray-900">Invoice Baru</h1>
          <p className="text-sm text-gray-500">Buat dan simpan invoice baru.</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleDownload}
            loading={downloading}
            icon={<Download className="w-4 h-4" />}
          >
            Unduh PDF
          </Button>
          <Button
            variant="outline"
            onClick={handleDownloadJPG}
            loading={downloadingJPG}
            icon={<Download className="w-4 h-4" />}
          >
            Unduh JPG
          </Button>
          <Button
            variant="primary"
            onClick={handleSave}
            loading={saving}
            icon={<Save className="w-4 h-4" />}
          >
            Simpan Invoice
          </Button>
        </div>
      </div>

      {/* Main Split Content Area */}
      <div className="flex flex-col xl:flex-row flex-1 overflow-hidden bg-gray-50">

        {/* Left Pane (Form Inputs) */}
        <div className="w-full xl:w-[45%] overflow-y-auto p-4 md:p-6 border-r border-gray-200 bg-gray-100/50">

          {/* Section 1: Detail Tagihan */}
          <div className="bg-white border border-gray-200 rounded-xl p-5 md:p-6 shadow-sm mb-6">
            <h3 className="text-lg font-bold text-gray-900 mb-1">Detail Tagihan</h3>
            <p className="text-sm text-gray-500 mb-6">Masukkan identitas penerima tagihan.</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <Input
                label="Ditagihkan Kepada"
                id="inv-billedTo"
                placeholder="Cth: PT Makmur Jaya"
                value={invoiceData.billedTo}
                onChange={(e) => updateInvoiceState('billedTo', e.target.value)}
              />
              <Input
                label="Nomor Whatsapp Klien"
                id="inv-billedToEmail"
                type="email"
                placeholder="081213141516"
                value={invoiceData.billedToEmail}
                onChange={(e) => updateInvoiceState('billedToEmail', e.target.value)}
              />
            </div>

            <div className="mb-4">
              <Input
                label="Alamat"
                id="inv-address"
                placeholder="Cth: Jl. Sudirman No. 123, Jakarta"
                value={invoiceData.address}
                onChange={(e) => updateInvoiceState('address', e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <Input
                label="Nomor Invoice"
                id="inv-number"
                placeholder="INV-XXXX"
                value={invoiceData.invoiceNumber}
                onChange={(e) => updateInvoiceState('invoiceNumber', e.target.value)}
                inputClassName="bg-gray-50"
              />
              <Select
                label="Mata Uang"
                id="inv-currency"
                value={invoiceData.currency}
                onChange={(e) => updateInvoiceState('currency', e.target.value)}
                options={[
                  { value: 'IDR', label: 'IDR (Rupiah)' },
                  { value: 'USD', label: 'USD (Dolar)' }
                ]}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Tanggal Diterbitkan"
                id="inv-dateIssued"
                type="date"
                value={invoiceData.dateIssued}
                onChange={(e) => updateInvoiceState('dateIssued', e.target.value)}
              />
              <Input
                label="Jatuh Tempo"
                id="inv-dueDate"
                type="date"
                value={invoiceData.dueDate}
                onChange={(e) => updateInvoiceState('dueDate', e.target.value)}
              />
            </div>
          </div>

          {/* Section 2: Detail Produk / Jasa */}
          <div className="bg-white border border-gray-200 rounded-xl p-5 md:p-6 shadow-sm mb-6">
            <h3 className="text-lg font-bold text-gray-900 mb-1">Detail Produk / Jasa</h3>
            <p className="text-sm text-gray-500 mb-4">Masukkan detail barang dan layanan.</p>

            <div className="bg-gray-50 rounded-lg p-2 mb-4">
              {/* Table Header */}
              <div className="grid grid-cols-12 gap-2 text-xs font-semibold text-gray-500 px-2 py-1 uppercase tracking-wider">
                <div className="col-span-6 md:col-span-5">Barang</div>
                <div className="col-span-2 text-center">Jml</div>
                <div className="col-span-4 md:col-span-3">Harga</div>
                <div className="hidden md:block md:col-span-2 text-right">Total</div>
              </div>

              {/* Items List */}
              <div id="items-container" className="space-y-2">
                {invoiceData.items.map((item) => (
                  <div
                    key={item.id}
                    className="grid grid-cols-12 gap-2 items-center bg-white p-2 rounded border border-gray-100 shadow-sm"
                  >
                    <div className="col-span-6 md:col-span-5 flex items-center gap-2">
                      <button
                        onClick={() => removeInvoiceItem(item.id)}
                        className="text-red-400 hover:text-red-600 transition-colors p-1"
                        title="Hapus item"
                      >
                        <Trash2 className="w-4 h-4 shrink-0" />
                      </button>
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => updateItem(item.id, 'name', e.target.value)}
                        className="w-full text-sm outline-none bg-transparent text-gray-800"
                        placeholder="Deskripsi barang/jasa..."
                      />
                    </div>
                    <div className="col-span-2">
                      <input
                        type="number"
                        value={item.qty}
                        onChange={(e) => updateItem(item.id, 'qty', e.target.value)}
                        className="w-full text-sm outline-none bg-transparent border-b border-gray-100 text-center text-gray-800"
                        min="1"
                      />
                    </div>
                    <div className="col-span-4 md:col-span-3 flex items-center">
                      <span className="text-xs text-gray-400 mr-1 shrink-0">{currencyPrefix}</span>
                      <input
                        type="number"
                        value={item.cost}
                        onChange={(e) => updateItem(item.id, 'cost', e.target.value)}
                        className="w-full text-sm outline-none bg-transparent border-b border-gray-100 text-gray-800"
                      />
                    </div>
                    <div className="hidden md:block md:col-span-2 text-right text-sm font-medium text-gray-700 truncate">
                      {formatCurrency(item.total, curr)}
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={addInvoiceItem}
                className="w-full mt-3 py-2 border border-dashed border-gray-300 rounded-md text-sm text-gray-600 hover:bg-gray-100 transition flex justify-center items-center gap-1 focus:outline-none"
              >
                <Plus className="w-4 h-4 shrink-0" /> Tambah Barang
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Pajak (%)"
                id="inv-taxRate"
                type="number"
                value={invoiceData.taxRate}
                onChange={(e) => updateInvoiceState('taxRate', e.target.value)}
                min="0"
              />
              <Input
                label={`Diskon (${curr})`}
                id="inv-discount"
                type="number"
                value={invoiceData.discount}
                onChange={(e) => updateInvoiceState('discount', e.target.value)}
                min="0"
              />
            </div>
          </div>

          {/* Buttons for Mobile Layout - bottom page action */}
          <div className="md:hidden mt-6 mb-4 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                onClick={handleDownload}
                loading={downloading}
                className="w-full"
                icon={<Download className="w-4 h-4" />}
              >
                Unduh PDF
              </Button>
              <Button
                variant="outline"
                onClick={handleDownloadJPG}
                loading={downloadingJPG}
                className="w-full"
                icon={<Download className="w-4 h-4" />}
              >
                Unduh JPG
              </Button>
            </div>
            <Button
              variant="primary"
              onClick={handleSave}
              loading={saving}
              className="w-full shadow-md"
              icon={<Save className="w-4 h-4" />}
            >
              Simpan Invoice
            </Button>
          </div>

        </div>

        {/* Right Pane (Live Preview Panel) */}
        <div className="w-full xl:w-[55%] bg-[#F3F4F6] p-4 md:p-8 overflow-y-auto flex justify-center items-start">

          {/* A4 Paper Container */}
          <div
            id="invoice-preview"
            className="bg-white w-full max-w-[210mm] min-h-[297mm] aspect-[1/1.414] paper-shadow rounded-sm relative p-8 md:p-12 text-sm text-gray-800 flex flex-col justify-between"
          >
            {/* Corner Fold Visual */}
            <div className="corner-fold hidden md:block"></div>

            <div>
              {/* A4 Header Section */}
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h1 className="text-4xl font-bold text-gray-900 tracking-tight mb-2">Invoice.</h1>
                  <div className="text-sm text-gray-500 flex gap-4 mt-4">
                    <div>
                      <span className="font-semibold text-gray-700">Nomor Invoice</span>
                      <br />
                      {invoiceData.invoiceNumber}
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

              {/* Billed Info Section */}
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
                    <p className="font-bold text-gray-900">{invoiceData.billedTo || '-'}</p>
                    {invoiceData.billedToEmail && <p className="text-gray-500 mt-1">{invoiceData.billedToEmail}</p>}
                    <p className="text-gray-500 mt-1 max-w-[200px] whitespace-pre-wrap">{invoiceData.address || '-'}</p>
                  </div>
                </div>

                {/* Issued & Due Dates */}
                <div className="grid grid-cols-2 gap-8  border-gray-100">
                  <div>
                    <p className="text-xs text-gray-400 font-semibold mb-1">Tanggal Diterbitkan:</p>
                    <p className="font-medium">{formatDate(invoiceData.dateIssued)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-semibold mb-1">Jatuh Tempo:</p>
                    <p className="font-medium">{formatDate(invoiceData.dueDate)}</p>
                  </div>
                </div>
              </div>


              {/* Items Table */}
              <div className='border-gray-100 border rounded-md p-4 mb-6'>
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
                    {invoiceData.items.map((item) => (
                      <tr key={item.id}>
                        <td className="py-4 font-medium text-gray-900">{item.name || '-'}</td>
                        <td className="py-4 text-center text-gray-600">{item.qty}</td>
                        <td className="py-4 text-right text-gray-600">{formatCurrency(item.cost || 0, curr)}</td>
                        <td className="py-4 text-right font-medium text-gray-900">{formatCurrency(item.total || 0, curr)}</td>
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
                    <span>{formatCurrency(totals.subtotal, curr)}</span>
                  </div>
                  {totals.tax > 0 && (
                    <div className="flex justify-between text-gray-500 text-sm">
                      <span>Pajak ({invoiceData.taxRate || 0}%)</span>
                      <span>{formatCurrency(totals.tax, curr)}</span>
                    </div>
                  )}
                  {invoiceData.discount > 0 && (
                    <div className="flex justify-between text-gray-500 text-sm">
                      <span>Diskon</span>
                      <span>-{formatCurrency(invoiceData.discount, curr)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-lg pt-3 border-t border-gray-200 text-gray-900">
                    <span>TOTAL</span>
                    <span>{formatCurrency(totals.total, curr)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Section */}
            <div className="mt-auto pt-6">
              {/* Left Bottom Bank Info */}
              {user.bankName && user.bankAccount && (
                <div className="text-sm text-gray-500 text-left mb-6 space-y-1">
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
        </div >
      </div >
    </div >
  );
}
