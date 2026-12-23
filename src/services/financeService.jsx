
import api from "../api/axios";

// ================================
// FEE STRUCTURES
// ================================

export const getFeeStructures = () =>
    api.get("/fee-structures");

export const getFeeStructuresByYear = (year) =>
    api.get(`/fee-structures/academic-year/${year}`);

export const getFeeStructuresByGrade = (grade) =>
    api.get(`/fee-structures/grade/${encodeURIComponent(grade)}`);

export const createFeeStructure = (data) =>
    api.post("/fee-structures", data);

export const updateFeeStructure = (id, data) =>
    api.put(`/fee-structures/${id}`, data);

export const deleteFeeStructure = (id) =>
    api.delete(`/fee-structures/${id}`);

// ================================
// STUDENT INVOICES
// ================================

export const getAllInvoices = () =>
    api.get("/invoices");

export const getInvoiceById = (id) =>
    api.get(`/invoices/${id}`);

export const getInvoicesByStudent = (studentId) =>
    api.get(`/invoices/student/${studentId}`);

export const createInvoice = (data) =>
    api.post("/invoices", data);

// ================================
// PAYMENTS
// ================================

export const getAllPayments = () =>
    api.get("/payments");

export const getPaymentById = (id) =>
    api.get(`/payments/${id}`);

export const getPaymentsByInvoice = (invoiceId) =>
    api.get(`/payments/invoice/${invoiceId}`);

export const getInvoicePaymentSummary = (invoiceId) =>
    api.get(`/payments/invoice/${invoiceId}/summary`);

export const recordPayment = (data) =>
    api.post("/payments", data);

// ================================
// RECEIPTS
// ================================

export const getReceiptById = (id) =>
    api.get(`/receipts/${id}`);

export const getReceiptByNumber = (receiptNumber) =>
    api.get(`/receipts/number/${encodeURIComponent(receiptNumber)}`);

export const getReceiptByPayment = (paymentId) =>
    api.get(`/receipts/payment/${paymentId}`);

export const getStudentReceipts = (studentId) =>
    api.get(`/receipts/student/${studentId}`);

// STUDENT FINANCE
export const getMyInvoices = () =>
    api.get("/invoices/my-invoices");

export const getMyPayments = () =>
    api.get("/payments/my-payments");

export const getMyReceipts = () =>
    api.get("/receipts/my-receipts");

