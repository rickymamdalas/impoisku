import React, { createContext, useState, useContext, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { api } from '../utils/api';
import { generateNewInvNumber } from '../utils/format';

const InvoiceContext = createContext();

const initialInvoiceState = () => ({
  invoiceNumber: generateNewInvNumber(),
  billedTo: '',
  billedToEmail: '',
  address: '',
  currency: 'IDR',
  dateIssued: new Date().toISOString().split('T')[0],
  dueDate: '',
  items: [{ id: Date.now(), name: '', qty: 1, cost: 0, total: 0 }],
  taxRate: 11, // Standard PPN Indonesia
  discount: 0,
  isPaid: false
});

export function InvoiceProvider({ children }) {
  const { user } = useAuth();
  const [invoiceData, setInvoiceData] = useState(initialInvoiceState());
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Reload history when user changes
  useEffect(() => {
    if (user) {
      loadHistory();
    } else {
      setHistory([]);
      setInvoiceData(initialInvoiceState());
    }
  }, [user]);

  const loadHistory = async () => {
    if (!user) return;
    setHistoryLoading(true);
    try {
      const res = await api.getHistory(user.email);
      if (res.success) {
        setHistory(res.data);
      }
    } catch (e) {
      console.error('Failed to load invoice history:', e);
    } finally {
      setHistoryLoading(false);
    }
  };

  const resetInvoice = () => {
    setInvoiceData(initialInvoiceState());
  };

  const updateInvoiceState = (key, value) => {
    setInvoiceData((prev) => ({
      ...prev,
      [key]: value
    }));
  };

  const addInvoiceItem = () => {
    setInvoiceData((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        { id: Date.now(), name: '', qty: 1, cost: 0, total: 0 }
      ]
    }));
  };

  const removeInvoiceItem = (id) => {
    setInvoiceData((prev) => {
      // Keep at least one item
      const newItems = prev.items.filter((item) => item.id !== id);
      return {
        ...prev,
        items: newItems.length > 0 ? newItems : [{ id: Date.now(), name: '', qty: 1, cost: 0, total: 0 }]
      };
    });
  };

  const updateItem = (id, field, value) => {
    setInvoiceData((prev) => {
      const updatedItems = prev.items.map((item) => {
        if (item.id === id) {
          const updatedItem = { ...item, [field]: value };
          // Calculate item total
          const qty = parseFloat(updatedItem.qty) || 0;
          const cost = parseFloat(updatedItem.cost) || 0;
          updatedItem.total = qty * cost;
          return updatedItem;
        }
        return item;
      });
      return {
        ...prev,
        items: updatedItems
      };
    });
  };

  const calculateTotals = (data = invoiceData) => {
    const subtotal = data.items.reduce((sum, item) => sum + (item.total || 0), 0);
    const taxRate = parseFloat(data.taxRate) || 0;
    const discount = parseFloat(data.discount) || 0;
    const tax = subtotal * (taxRate / 100);
    const total = subtotal + tax - discount;
    return { subtotal, tax, total };
  };

  const saveInvoice = async () => {
    if (!user) return { success: false, message: 'Tidak terautentikasi' };
    
    const totals = calculateTotals();
    const payload = {
      ...invoiceData,
      total: totals.total,
      isPaid: invoiceData.isPaid ?? false
    };

    // Optimistic state update in UI
    const historyItem = {
      invoiceNumber: payload.invoiceNumber,
      clientName: payload.billedTo || '-',
      date: payload.dateIssued,
      total: totals.total,
      isPaid: payload.isPaid,
      dataJSON: JSON.stringify(payload)
    };

    setHistory((prev) => {
      const existingIdx = prev.findIndex((i) => i.invoiceNumber === payload.invoiceNumber);
      const updated = [...prev];
      if (existingIdx >= 0) {
        updated[existingIdx] = historyItem;
      } else {
        updated.unshift(historyItem);
      }
      return updated;
    });

    const res = await api.saveInvoice(user.email, JSON.stringify(payload));
    // Reload database in background to be in sync
    loadHistory();
    return res;
  };

  const deleteInvoice = async (invoiceNumber) => {
    if (!user) return { success: false, message: 'Tidak terautentikasi' };
    
    // Optimistic delete
    setHistory((prev) => prev.filter((i) => i.invoiceNumber !== invoiceNumber));
    
    const res = await api.deleteInvoice(user.email, invoiceNumber);
    loadHistory();
    return res;
  };

  const loadInvoiceToEdit = (invoice) => {
    try {
      const parsed = JSON.parse(invoice.dataJSON);
      setInvoiceData(parsed);
    } catch (e) {
      console.error('Failed to parse invoice JSON for edit:', e);
    }
  };

  const updateInvoiceStatus = async (invoiceNumber, isPaid) => {
    if (!user) return { success: false, message: 'Tidak terautentikasi' };

    // Optimistic state update in UI
    setHistory((prev) =>
      prev.map((inv) =>
        inv.invoiceNumber === invoiceNumber
          ? {
              ...inv,
              isPaid,
              dataJSON: (() => {
                try {
                  const parsed = JSON.parse(inv.dataJSON);
                  parsed.isPaid = isPaid;
                  return JSON.stringify(parsed);
                } catch (e) {
                  return inv.dataJSON;
                }
              })()
            }
          : inv
      )
    );

    const res = await api.updateInvoiceStatus(user.email, invoiceNumber, isPaid);
    loadHistory();
    return res;
  };

  return (
    <InvoiceContext.Provider
      value={{
        invoiceData,
        history,
        historyLoading,
        loadHistory,
        resetInvoice,
        updateInvoiceState,
        addInvoiceItem,
        removeInvoiceItem,
        updateItem,
        calculateTotals,
        saveInvoice,
        deleteInvoice,
        loadInvoiceToEdit,
        updateInvoiceStatus
      }}
    >
      {children}
    </InvoiceContext.Provider>
  );
}

export function useInvoice() {
  const context = useContext(InvoiceContext);
  if (!context) {
    throw new Error('useInvoice must be used within an InvoiceProvider');
  }
  return context;
}
