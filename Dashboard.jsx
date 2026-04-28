import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { Plus, Edit2, Trash2, Save, X } from 'lucide-react';

const Dashboard = () => {
    const [products, setProducts] = useState([]);
    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({ name: '', price: '', category: 'Tea' });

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

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                const { error } = await supabase
                    .from('products')
                    .update(formData)
                    .eq('id', editingId);
                if (error) throw error;
            } else {
                const { error } = await supabase
                    .from('products')
                    .insert([formData]);
                if (error) throw error;
            }
            setFormData({ name: '', price: '', category: 'Tea' });
            setIsAdding(false);
            setEditingId(null);
            fetchProducts();
        } catch (err) {
            console.error(err);
        }
    };

    const handleEdit = (p) => {
        setFormData({ name: p.name, price: p.price, category: p.category });
        setEditingId(p.id);
        setIsAdding(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Delete this product?')) {
            const { error } = await supabase
                .from('products')
                .delete()
                .eq('id', id);
            if (error) console.error(error);
            else fetchProducts();
        }
    };

    return (
        <div className="fade-in">
            <div className="page-header">
                <div>
                    <h1 style={{ fontSize: '2rem' }}>Product Management</h1>
                    <p style={{ color: '#94a3b8' }}>Manage your tea shop menu items</p>
                </div>
                <button className="btn btn-primary" style={{ width: 'auto' }} onClick={() => setIsAdding(true)}>
                    <Plus size={20} />
                    Add Product
                </button>
            </div>

            {isAdding && (
                <div className="glass" style={{ padding: '2rem', marginBottom: '2rem' }}>
                    <form onSubmit={handleSave} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '1rem', alignItems: 'end' }}>
                        <div className="form-group" style={{ margin: 0 }}>
                            <label className="form-label">Name</label>
                            <input 
                                className="form-input" 
                                value={formData.name} 
                                onChange={(e) => setFormData({...formData, name: e.target.value})} 
                                required 
                            />
                        </div>
                        <div className="form-group" style={{ margin: 0 }}>
                            <label className="form-label">Price</label>
                            <input 
                                type="number" 
                                className="form-input" 
                                value={formData.price} 
                                onChange={(e) => setFormData({...formData, price: e.target.value})} 
                                required 
                            />
                        </div>
                        <div className="form-group" style={{ margin: 0 }}>
                            <label className="form-label">Category</label>
                            <select 
                                className="form-input" 
                                value={formData.category} 
                                onChange={(e) => setFormData({...formData, category: e.target.value})}
                            >
                                <option>Tea</option>
                                <option>Coffee</option>
                                <option>Snacks</option>
                            </select>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button type="submit" className="btn btn-primary" style={{ width: 'auto' }}><Save size={18} /></button>
                            <button type="button" className="btn btn-secondary" style={{ width: 'auto' }} onClick={() => { setIsAdding(false); setEditingId(null); }}><X size={18} /></button>
                        </div>
                    </form>
                </div>
            )}

            <div className="card-grid">
                {products.map(p => (
                    <div key={p.id} className="product-card glass fade-in">
                        <div className="product-info">
                            <span className="product-category">{p.category}</span>
                            <h3>{p.name}</h3>
                            <p className="product-price">₹{p.price}</p>
                        </div>
                        <div className="card-actions">
                            <button className="btn btn-secondary" onClick={() => handleEdit(p)}>
                                <Edit2 size={16} />
                                Edit
                            </button>
                            <button className="btn btn-secondary" style={{ color: '#ef4444' }} onClick={() => handleDelete(p.id)}>
                                <Trash2 size={16} />
                                Delete
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Dashboard;
