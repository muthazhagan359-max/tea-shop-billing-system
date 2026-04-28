import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { Calendar, User, Eye, ArrowRight } from 'lucide-react';

const History = () => {
    const [bills, setBills] = useState([]);
    const [selectedBill, setSelectedBill] = useState(null);

    useEffect(() => {
        fetchBills();
    }, []);

    const fetchBills = async () => {
        const { data, error } = await supabase
            .from('bills')
            .select('*')
            .order('created_at', { ascending: false });
        
        if (error) console.error(error);
        else setBills(data || []);
    };

    const fetchBillDetail = async (id) => {
        const { data, error } = await supabase
            .from('bills')
            .select('*, bill_items(*, product(name))')
            .eq('id', id)
            .single();
        
        if (error) {
            console.error(error);
            return;
        }

        setSelectedBill({
            bill: data,
            items: data.bill_items.map(item => ({
                id: item.id,
                product_name: item.product.name,
                quantity: item.quantity,
                unit_price: item.unit_price,
                subtotal: item.subtotal
            }))
        });
    };

    return (
        <div className="fade-in">
            <div className="page-header">
                <div>
                    <h1 style={{ fontSize: '2rem' }}>Billing History</h1>
                    <p style={{ color: '#94a3b8' }}>Review past transactions and sales</p>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: selectedBill ? '1fr 400px' : '1fr', gap: '2rem' }}>
                <div className="glass" style={{ overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--glass-border)', background: 'rgba(255,255,255,0.02)' }}>
                                <th style={{ padding: '1rem' }}>ID</th>
                                <th style={{ padding: '1rem' }}>Customer</th>
                                <th style={{ padding: '1rem' }}>Date</th>
                                <th style={{ padding: '1rem' }}>Total</th>
                                <th style={{ padding: '1rem' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bills.map(bill => (
                                <tr key={bill.id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                                    <td style={{ padding: '1rem' }}>#{bill.id}</td>
                                    <td style={{ padding: '1rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <User size={14} color="#94a3b8" />
                                            {bill.customer_name || 'Guest'}
                                        </div>
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <Calendar size={14} color="#94a3b8" />
                                            {new Date(bill.created_at).toLocaleDateString()}
                                        </div>
                                    </td>
                                    <td style={{ padding: '1rem', fontWeight: '600' }}>₹{bill.total_amount.toFixed(2)}</td>
                                    <td style={{ padding: '1rem' }}>
                                        <button className="btn btn-secondary" style={{ width: 'auto', padding: '0.25rem 0.75rem' }} onClick={() => fetchBillDetail(bill.id)}>
                                            <Eye size={16} />
                                            View
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {selectedBill && (
                    <div className="glass fade-in" style={{ padding: '1.5rem', height: 'fit-content' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                            <h2>Bill Details #{selectedBill.bill.id}</h2>
                            <button className="btn btn-secondary" style={{ width: 'auto', padding: '0.25rem' }} onClick={() => setSelectedBill(null)}><ArrowRight size={20} /></button>
                        </div>
                        <div style={{ marginBottom: '1.5rem', color: '#94a3b8' }}>
                            <p>Customer: {selectedBill.bill.customer_name || 'Guest'}</p>
                            <p>Date: {new Date(selectedBill.bill.created_at).toLocaleString()}</p>
                        </div>
                        <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '1rem' }}>
                            {selectedBill.items.map(item => (
                                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                                    <span>{item.product_name} x {item.quantity}</span>
                                    <span>₹{item.subtotal.toFixed(2)}</span>
                                </div>
                            ))}
                        </div>
                        <div style={{ borderTop: '1px solid var(--glass-border)', marginTop: '1rem', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', fontWeight: '700', fontSize: '1.25rem' }}>
                            <span>Total</span>
                            <span>₹{selectedBill.bill.total_amount.toFixed(2)}</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default History;
