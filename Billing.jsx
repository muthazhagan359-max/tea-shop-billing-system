import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { Plus, Minus, Trash2, CreditCard, User } from 'lucide-react';

const Billing = () => {
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState([]);
    const [customerName, setCustomerName] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .order('name', { ascending: true });
        if (error) console.error(error);
        else setProducts(data || []);
    };

    const addToCart = (product) => {
        const existing = cart.find(item => item.product_id === product.id);
        if (existing) {
            setCart(cart.map(item => 
                item.product_id === product.id 
                ? { ...item, quantity: item.quantity + 1 } 
                : item
            ));
        } else {
            setCart([...cart, { 
                product_id: product.id, 
                name: product.name, 
                unit_price: product.price, 
                quantity: 1 
            }]);
        }
    };

    const updateQuantity = (productId, delta) => {
        setCart(cart.map(item => {
            if (item.product_id === productId) {
                const newQty = Math.max(1, item.quantity + delta);
                return { ...item, quantity: newQty };
            }
            return item;
        }));
    };

    const removeFromCart = (productId) => {
        setCart(cart.filter(item => item.product_id !== productId));
    };

    const totalAmount = cart.reduce((sum, item) => sum + (item.unit_price * item.quantity), 0);

    const handleCheckout = async () => {
        if (cart.length === 0) return;
        setLoading(true);
        try {
            // 1. Insert Bill
            const { data: billData, error: billError } = await supabase
                .from('bills')
                .insert([{
                    customer_name: customerName,
                    total_amount: totalAmount
                }])
                .select()
                .single();

            if (billError) throw billError;

            // 2. Insert Bill Items
            const billItems = cart.map(item => ({
                bill_id: billData.id,
                product_id: item.product_id,
                quantity: item.quantity,
                unit_price: item.unit_price,
                subtotal: item.quantity * item.unit_price
            }));

            const { error: itemsError } = await supabase
                .from('bill_items')
                .insert(billItems);

            if (itemsError) throw itemsError;

            alert('Bill generated successfully!');
            setCart([]);
            setCustomerName('');
        } catch (err) {
            console.error(err);
            alert('Error generating bill');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="billing-layout fade-in">
            <div className="item-selection">
                <h2 style={{ marginBottom: '1.5rem' }}>Menu Items</h2>
                <div className="card-grid">
                    {products.map(p => (
                        <div key={p.id} className="product-card glass fade-in" style={{ cursor: 'pointer' }} onClick={() => addToCart(p)}>
                            <div className="product-info">
                                <span className="product-category">{p.category}</span>
                                <h3>{p.name}</h3>
                                <p className="product-price">₹{p.price}</p>
                            </div>
                            <button className="btn btn-primary" style={{ height: '40px' }}>
                                <Plus size={18} />
                                Add
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            <div className="cart-summary glass">
                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--glass-border)' }}>
                    <h2 style={{ marginBottom: '1rem' }}>Current Bill</h2>
                    <div className="form-group" style={{ margin: 0 }}>
                        <div style={{ position: 'relative' }}>
                            <User size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: '#94a3b8' }} />
                            <input 
                                className="form-input" 
                                style={{ paddingLeft: '40px' }}
                                placeholder="Customer Name (Optional)"
                                value={customerName}
                                onChange={(e) => setCustomerName(e.target.value)}
                            />
                        </div>
                    </div>
                </div>

                <div className="cart-items">
                    {cart.length === 0 ? (
                        <div style={{ textAlign: 'center', color: '#94a3b8', marginTop: '2rem' }}>
                            Cart is empty. Select items to start billing.
                        </div>
                    ) : (
                        cart.map(item => (
                            <div key={item.product_id} className="cart-item">
                                <div>
                                    <h4 style={{ marginBottom: '0.25rem' }}>{item.name}</h4>
                                    <p style={{ fontSize: '0.875rem', color: '#94a3b8' }}>₹{item.unit_price} x {item.quantity}</p>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', padding: '0.25rem' }}>
                                        <button className="btn btn-secondary" style={{ width: '28px', height: '28px', padding: 0 }} onClick={(e) => { e.stopPropagation(); updateQuantity(item.product_id, -1); }}><Minus size={14} /></button>
                                        <span style={{ minWidth: '20px', textAlign: 'center' }}>{item.quantity}</span>
                                        <button className="btn btn-secondary" style={{ width: '28px', height: '28px', padding: 0 }} onClick={(e) => { e.stopPropagation(); updateQuantity(item.product_id, 1); }}><Plus size={14} /></button>
                                    </div>
                                    <button className="btn btn-secondary" style={{ width: '32px', height: '32px', padding: 0, color: '#ef4444' }} onClick={(e) => { e.stopPropagation(); removeFromCart(item.product_id); }}><Trash2 size={16} /></button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="cart-footer">
                    <div className="total-row">
                        <span>Total</span>
                        <span>₹{totalAmount.toFixed(2)}</span>
                    </div>
                    <button className="btn btn-primary" onClick={handleCheckout} disabled={cart.length === 0 || loading}>
                        <CreditCard size={20} />
                        {loading ? 'Processing...' : 'Complete Bill'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Billing;
