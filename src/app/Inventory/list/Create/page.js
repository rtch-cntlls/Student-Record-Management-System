'use client'

import { useState } from "react";
import Sidebar from "../../../../components/sidebar"  
import Link from "next/link";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { createClient } from "@/utils/supabaseClient";

export default function Create() {
    const router = useRouter();
    const [form, setForm] = useState({
        name: "",
        category: "",
        description: "",
        quantity: 0,
        price: 0,
        unit: "",
        status: "Available",
        room_location: "",
        assigned_to: "",  
        supplier: "",
        purchase_date: "" 
    });

    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        setFile(selectedFile);
        if (selectedFile) {
            setPreview(URL.createObjectURL(selectedFile));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            let imageBase64 = null;
            if (file) {
                imageBase64 = await new Promise((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onload = () => resolve(reader.result);
                    reader.onerror = (err) => reject(err);
                    reader.readAsDataURL(file);
                });
            }

            const { data, error } = await createClient
                .from('inventory')
                .insert([
                    { 
                        name: form.name,
                        category: form.category,
                        description: form.description,
                        quantity: parseInt(form.quantity),
                        price: parseFloat(form.price),
                        unit: form.unit,
                        status: form.status,
                        room_location: form.room_location,
                        assigned_to: form.assigned_to,
                        supplier: form.supplier,
                        purchase_date: form.purchase_date ? new Date(form.purchase_date).toISOString() : null,
                        image: imageBase64
                    }
                ])
                .select();

            if (error) throw error;

            await Swal.fire({
                icon: 'success',
                title: 'Success!',
                text: 'Item added to the vault.',
                confirmButtonColor: '#10b981',
            });
            
            router.push("/Inventory/list");

        } catch (error) {
            console.error("Insert Error:", error.message);
            Swal.fire({ 
                icon: 'error', 
                title: 'Submission Failed', 
                text: error.message 
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="d-flex bg-light min-vh-100" style={{ backgroundColor: '#f8fafc' }}>
            <div className="flex-shrink-0"><Sidebar /></div>
            <div className="flex-grow-1 p-4 p-md-5">
                <div className="container-xl">
                    <div className="d-flex justify-content-between align-items-end mb-4">
                        <div>
                            <nav aria-label="breadcrumb">
                                <ol className="breadcrumb mb-2" style={{ fontSize: '0.85rem' }}>
                                    <li className="breadcrumb-item"><Link href="/Inventory/dashboard" className="text-muted text-decoration-none">Dashboard</Link></li>
                                    <li className="breadcrumb-item"><Link href="/Inventory/list" className="text-muted text-decoration-none">Inventory</Link></li>
                                    <li className="breadcrumb-item active fw-medium text-primary">New Item</li>
                                </ol>
                            </nav>
                            <h2 className="fw-bold text-dark mb-1">Create New Item</h2>
                            <p className="text-secondary m-0">Set up a new asset in your inventory tracking system.</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="row g-4">
                            <div className="col-lg-8">
                                <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
                                    <h5 className="fw-bold mb-4 d-flex align-items-center">
                                        <span className="badge bg-primary-soft text-primary me-2 p-2 rounded-3">
                                            <i className="bi bi-info-circle"></i>
                                        </span>
                                        General Information
                                    </h5>
                                    
                                    <div className="mb-4">
                                        <label className="form-label small fw-bold text-uppercase text-muted">Item Name</label>
                                        <input name="name" type="text" className="form-control bg-light border-0 px-3" placeholder="e.g. MacBook Pro 16" required onChange={handleChange} />
                                    </div>

                                    <div className="mb-4">
                                        <label className="form-label small fw-bold text-uppercase text-muted">Description</label>
                                        <textarea name="description" className="form-control bg-light border-0 px-3" rows="5" placeholder="Provide detailed specifications..." onChange={handleChange}></textarea>
                                    </div>

                                    <div className="row g-3">
                                        <div className="col-md-6">
                                            <label className="form-label small fw-bold text-uppercase text-muted">Category</label>
                                            <input name="category" type="text" className="form-control bg-light border-0" placeholder="Hardware" onChange={handleChange} />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label small fw-bold text-uppercase text-muted">Status</label>
                                            <select name="status" className="form-select bg-light border-0" onChange={handleChange}>
                                                <option value="Available">Available</option>
                                                <option value="In Use">In Use</option>
                                                <option value="Maintenance">Maintenance</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                <div className="card border-0 shadow-sm rounded-4 p-4">
                                    <h5 className="fw-bold mb-4 d-flex align-items-center">
                                        <span className="badge bg-success-soft text-success me-2 p-2 rounded-3">
                                            <i className="bi bi-currency-dollar"></i>
                                        </span>
                                        Logistics & Pricing
                                    </h5>
                                    <div className="row g-3">
                                        <div className="col-md-4">
                                            <label className="form-label small fw-bold text-uppercase text-muted">Quantity</label>
                                            <input name="quantity" type="number" className="form-control bg-light border-0" onChange={handleChange} />
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label small fw-bold text-uppercase text-muted">Unit</label>
                                            <input name="unit" type="text" className="form-control bg-light border-0" placeholder="pcs" onChange={handleChange} />
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label small fw-bold text-uppercase text-muted">Price per Unit</label>
                                            <div className="input-group">
                                                <span className="input-group-text bg-light border-0">₱</span>
                                                <input name="price" type="number" step="0.01" className="form-control bg-light border-0" onChange={handleChange} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="col-lg-4">
                                <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
                                    <h5 className="fw-bold mb-3">Media</h5>
                                    <div 
                                        className="position-relative border-2 rounded-4 d-flex flex-column align-items-center justify-content-center overflow-hidden" 
                                        style={{ borderStyle: 'dashed', borderColor: '#e2e8f0', minHeight: '220px', backgroundColor: '#f8fafc' }}>
                                        {preview ? (
                                            <>
                                                <img src={preview} alt="Preview" className="w-100 h-100 position-absolute" style={{ objectFit: 'cover' }} />
                                                <button 
                                                    type="button" 
                                                    className="btn btn-sm btn-danger position-absolute top-0 end-0 m-2"
                                                    onClick={() => {setPreview(null); setFile(null);}}
                                                >Remove</button>
                                            </>
                                        ) : (
                                            <label htmlFor="itemImage" className="text-center p-4 w-100" style={{ cursor: 'pointer' }}>
                                                <div className="mb-2 text-primary">
                                                    <i className="bi bi-cloud-arrow-up-fill fs-1"></i>
                                                </div>
                                                <span className="d-block fw-bold small">Upload Photo</span>
                                                <span className="text-muted small">PNG, JPG up to 5MB</span>
                                                <input type="file" className="d-none" id="itemImage" accept="image/*" onChange={handleFileChange} />
                                            </label>
                                        )}
                                    </div>
                                </div>

                                <div className="card border-0 shadow-sm rounded-4 p-4">
                                    <h5 className="fw-bold mb-4 text-dark">Location & Tracking</h5>
                                    <div className="mb-3">
                                        <label className="form-label small fw-bold text-uppercase text-muted">Room / Location</label>
                                        <input name="room_location" type="text" className="form-control bg-light border-0" placeholder="Storage A" onChange={handleChange} />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label small fw-bold text-uppercase text-muted">Assigned To</label>
                                        <input name="assigned_to" type="text" className="form-control bg-light border-0" placeholder="Employee Name" onChange={handleChange} />
                                    </div>
                                    <div className="mb-0">
                                        <label className="form-label small fw-bold text-uppercase text-muted">Purchase Date</label>
                                        <input name="purchase_date" type="date" className="form-control bg-light border-0" onChange={handleChange} />
                                    </div>
                                </div>

                                <div className="mt-4">
                                    <button 
                                        type="submit" 
                                        disabled={loading} 
                                        className="btn btn-primary w-100 py-3 rounded-3 shadow-sm fw-bold d-flex align-items-center justify-content-center"
                                    >
                                        {loading ? (
                                            <span className="spinner-border spinner-border-sm me-2"></span>
                                        ) : (
                                            <i className="bi bi-plus-lg me-2"></i>
                                        )}
                                        {loading ? "Processing..." : "Save New Item"}
                                    </button>
                                    <Link href="/Inventory" className="btn btn-link w-100 text-muted text-decoration-none mt-2 small">
                                        Cancel and return
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}