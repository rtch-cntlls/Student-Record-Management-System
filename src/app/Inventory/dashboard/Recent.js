'use client'
import { useState, useEffect } from 'react';
import { createBrowserSupabaseClient } from "@/utils/supabaseClient"; 
import Link from 'next/link';

export default function Recent() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const supabase = createBrowserSupabaseClient ();

    useEffect(() => {
        async function fetchRecent() {
            setLoading(true);
            try {
                const { data, error } = await supabase
                    .from('inventory')
                    .select('*')
                    .order('created_at', { ascending: false })
                    .limit(2);

                if (error) throw error;
                setItems(data || []);
            } catch (error) {
                console.error("Failed to fetch items:", error.message);
            } finally {
                setLoading(false);
            }
        }
        fetchRecent();
    }, []);

    return (
        <div className="card border-0 shadow-sm rounded overflow-hidden">
            <div className="p-4 bg-white border-bottom d-flex justify-content-between align-items-center ">
                <div>
                    <p className="m-0 text-muted fw-bold text-uppercase text-dark">Recently Added</p>
                    <p className="text-muted small m-0" style={{ fontSize: '11px'}}>Latest inventory entries</p>
                </div>
                <Link href="/Inventory/list/Create" className="btn bg-purple btn-sm" style={{fontSize: '12px'}}>
                    <i className="bi bi-plus-lg me-1"></i> Add Item
                </Link>
            </div>

            <div className="card-body p-3 bg-white ">
                {loading ? (
                    <div className="text-center py-5">
                        <div className="spinner-border spinner-border-sm text-primary"></div>
                    </div>
                ) : items.length === 0 ? (
                    <div className="text-center text-muted py-5">
                        <i className="bi bi-box-seam d-block fs-2 opacity-25"></i>
                        <p className="mt-2 small">No items added yet.</p>
                    </div>
                ) : (
                    <div className="d-flex flex-column gap-3">
                        {items.map((item) => (
                            <div key={item.id} className="card border-0 shadow-sm rounded-3 hover-lift transition-all">
                                <div className="card-body p-2">
                                    <div className="d-flex align-items-center">
                                        <img 
                                            src={item.image || "/placeholder.png"} 
                                            alt={item.name} 
                                            width={100} 
                                            height={67} 
                                            className="rounded-2 me-3 object-fit-cover border"
                                        />
                                        <div className="flex-grow-1">
                                            <p className="m-0 text-dark" style={{ fontSize: '14px' }}>
                                                {item.name}
                                            </p>
                                            <span className="badge bg-primary-subtle text-dark text-uppercase mt-1" style={{ fontSize: '9px' }}>
                                                {item.category}
                                            </span>
                                            <p className="m-0 text-muted mt-1" style={{ fontSize: '0.75rem' }}>
                                                Qty: <span className="text-dark">{item.quantity}</span>
                                            </p>
                                        </div>
                                        <div className="ps-2">
                                            <Link 
                                                href={`/Inventory/list?view=${item.id}`}  
                                                style={{ fontSize: '11px'}}
                                                className="btn btn-light btn-sm text-dark rounded-2 border" >
                                                <i className="bi bi-chevron-right"></i>
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="p-3 bg-white border-top text-center">
                <Link href="/Inventory/list" className="text-decoration-none small text-dark">
                    View Full Inventory <i className="bi bi-arrow-right ms-1"></i>
                </Link>
            </div>
        </div>
    );
}