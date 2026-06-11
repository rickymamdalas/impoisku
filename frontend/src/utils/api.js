import { supabase } from './supabaseClient';

export const api = {
  async getHistory() {
    const { data, error } = await supabase
      .from('invoices')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching invoice history:', error);
      return { success: false, data: [] };
    }

    const formatted = data.map((inv) => ({
      invoiceNumber: inv.invoice_number,
      clientName: inv.client_name,
      date: inv.date,
      total: inv.total,
      isPaid: inv.is_paid,
      dataJSON: typeof inv.data_json === 'string' ? inv.data_json : JSON.stringify(inv.data_json)
    }));

    return { success: true, data: formatted };
  },

  async saveInvoice(email, invoiceData) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false, message: 'Tidak terautentikasi' };

    const parsed = typeof invoiceData === 'string' ? JSON.parse(invoiceData) : invoiceData;
    
    const dbItem = {
      user_id: user.id,
      invoice_number: parsed.invoiceNumber,
      client_name: parsed.billedTo || '-',
      date: parsed.dateIssued,
      total: parsed.total,
      is_paid: parsed.isPaid ?? false,
      data_json: parsed
    };

    const { error } = await supabase
      .from('invoices')
      .upsert(dbItem, { onConflict: 'user_id,invoice_number' });

    if (error) {
      console.error('Error saving invoice:', error);
      return { success: false, message: error.message };
    }

    return { success: true, message: 'Invoice tersimpan.' };
  },

  async deleteInvoice(email, invoiceNumber) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false, message: 'Tidak terautentikasi' };

    const { error } = await supabase
      .from('invoices')
      .delete()
      .eq('user_id', user.id)
      .eq('invoice_number', invoiceNumber);

    if (error) {
      console.error('Error deleting invoice:', error);
      return { success: false, message: error.message };
    }

    return { success: true, message: 'Invoice dihapus.' };
  },

  async updateInvoiceStatus(email, invoiceNumber, isPaid) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false, message: 'Tidak terautentikasi' };

    // Get current data_json to keep internal fields consistent
    const { data: current, error: fetchError } = await supabase
      .from('invoices')
      .select('data_json')
      .eq('user_id', user.id)
      .eq('invoice_number', invoiceNumber)
      .single();

    if (fetchError) {
      console.error('Error fetching invoice for status update:', fetchError);
      return { success: false, message: fetchError.message };
    }

    const parsed = typeof current.data_json === 'string' ? JSON.parse(current.data_json) : current.data_json;
    const updatedDataJson = { ...parsed, isPaid };

    const { error } = await supabase
      .from('invoices')
      .update({
        is_paid: isPaid,
        data_json: updatedDataJson
      })
      .eq('user_id', user.id)
      .eq('invoice_number', invoiceNumber);

    if (error) {
      console.error('Error updating status:', error);
      return { success: false, message: error.message };
    }

    return { success: true, message: 'Status pembayaran diperbarui.' };
  }
};
