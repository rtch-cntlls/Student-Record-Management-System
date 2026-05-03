'use client'

import { useState } from "react";
import Sidebar from "../../../../components/sidebar";
import Header from "../../../../components/header";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { createBrowserSupabaseClient  } from "@/utils/supabaseClient";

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
            const supabase = createBrowserSupabaseClient ();
            let imageUrl = null;
    
            if (file) {
                const fileExt = file.name.split('.').pop();
                const fileName = `${Math.random()}.${fileExt}`;
                const filePath = `inventory-images/${fileName}`;
    
                const { error: uploadError } = await supabase.storage
                    .from('inventory_files')
                    .upload(filePath, file);
    
                if (uploadError) throw uploadError;

                const { data: publicUrlData } = supabase.storage
                    .from('inventory_files')
                    .getPublicUrl(filePath);
                
                imageUrl = publicUrlData.publicUrl;
            }
    
            const { data, error } = await supabase
                .from('inventory')
                .insert([{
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
                    purchase_date: form.purchase_date || null,
                    image: imageUrl 
                }])
                .select();
    
            if (error) throw error;
    
            await Swal.fire({
                icon: 'success',
                title: 'Item Added Successfully',
                text: `A new record for ${name} has been securely added to the inventory.`,
                background: '#ffffff',
                iconColor: '#6366f1',
                timer: 2500,
                timerProgressBar: true,
                showConfirmButton: false,
                customClass: {
                  popup: 'rounded-4 border-0 shadow-lg',
                  title: 'fw-bold fs-5',
                  htmlContainer: 'text-muted small'
                }
              });
            router.push("/Inventory/list");
    
        } catch (error) {
            console.error("Error:", error.message);
            Swal.fire({
                icon: 'error',
                title: 'Action Failed',
                text: `Unable to process your request: ${error.message || 'Please check your connection and try again.'}`,
                background: '#ffffff',
                iconColor: '#dc3545',
                timer: 4000,
                timerProgressBar: true,
                showConfirmButton: true,
                confirmButtonColor: '#dc3545',
                customClass: {
                  popup: 'rounded-4 border-0 shadow-lg',
                  title: 'fw-bold fs-5',
                  htmlContainer: 'text-muted small'
                }
              });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="d-flex min-vh-100">
            <Sidebar />
            <div className="flex-grow-1 bg-light">
                <Header />
                <div className="p-4 p-md-4">
                    <div className="">
                        <div className="d-flex justify-content-between align-items-end mb-4">
                            <div>
                                <h6 className="fw-bold text-dark mb-1">Create New Item</h6 >
                                <p className="text-secondary m-0">Set up a new asset in your inventory tracking system.</p>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="row g-4">
                                <div className="col-lg-8">
                                    <div className="card border-0 shadow-sm rounded p-4 mb-2">
                                        <p className="fw-bold mb-3 text-muted text-uppercase">
                                            General Information
                                        </p>
                                        
                                        <div className="mb-4">
                                            <label className="form-label small fw-bold text-uppercase text-muted">Item Name</label>
                                            <input name="name" type="text" className="form-control form-control-sm bg-light border-0 px-3" placeholder="e.g. MacBook Pro 16" required onChange={handleChange} />
                                        </div>

                                        <div className="mb-4">
                                            <label className="form-label small fw-bold text-uppercase text-muted">Description</label>
                                            <textarea name="description" className="form-control form-control-sm bg-light border-0 px-3" rows="5" placeholder="Provide detailed specifications..." onChange={handleChange}></textarea>
                                        </div>

                                        <div className="row g-3">
                                            <div className="col-md-6">
                                                <label className="form-label small fw-bold text-uppercase text-muted">Category</label>
                                                <select 
                                                    name="category" 
                                                    className="form-select form-select-sm bg-light border-0" 
                                                    onChange={handleChange}
                                                    required >
                                                    <option value="">Select a category</option>
                                                    
                                                    <optgroup label="Technology & Equipment">
                                                    <option value="it & computing">IT & Computing</option>
                                                    </optgroup>

                                                    <optgroup label="Furniture & Facility">
                                                    <option value="furniture">Furniture</option>
                                                    <option value="maintenance">Maintenance</option>
                                                    </optgroup>

                                                    <optgroup label="Educational Supplies">
                                                    <option value="teaching materials">Teaching Materials</option>
                                                    <option value="office & stationery">Office & Stationery</option>
                                                    <option value="science & lab">Science & Lab</option>
                                                    <option value="music & arts">Music & Arts</option>
                                                    <option value="sports &p e">Sports & PE</option>
                                                    </optgroup>
                                                </select>
                                            </div>
                                            <div className="col-md-6">
                                                <label className="form-label small fw-bold text-uppercase text-muted">Status</label>
                                                <select name="status" className="form-select form-select-sm bg-light border-0" 
                                                onChange={handleChange}>
                                                    <option value="">Select a status</option>
                                                    <option value="Available">Available</option>
                                                    <option value="In Use">In Use</option>
                                                    <option value="Maintenance">Maintenance</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="card border-0 shadow-sm rounded p-4 mt-4">
                                        <p className="fw-bold mb-3 text-uppercase text-muted">
                                            Logistics & Pricing
                                        </p   >
                                        <div className="row g-3">
                                            <div className="col-md-4">
                                                <label className="form-label small fw-bold text-uppercase text-muted">Quantity</label>
                                                <input name="quantity" type="number" className="form-control form-control-sm bg-light border-0" onChange={handleChange} />
                                            </div>
                                            <div className="col-md-4">
                                                <label className="form-label small fw-bold text-uppercase text-muted">Unit</label>
                                                <input name="unit" type="text" className="form-control form-control-sm bg-light border-0" placeholder="pcs" onChange={handleChange} />
                                            </div>
                                            <div className="col-md-4">
                                                <label className="form-label small fw-bold text-uppercase text-muted">Price per Unit</label>
                                                <div className="input-group">
                                                    <span className="input-group-text bg-light border-0">₱</span>
                                                    <input name="price" type="number" step="0.01" className="form-control form-control-sm bg-light border-0" onChange={handleChange} />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="col-lg-4">
                                    <div className="card border-0 shadow-sm rounded p-4 mb-4">
                                        <h6 className="fw-bold mb-3">Media</h6 >
                                        <div 
                                            className="position-relative border-2 rounded d-flex flex-column align-items-center justify-content-center overflow-hidden" 
                                            style={{ borderStyle: 'dashed', borderColor: '#e2e8f0', minHeight: '150px', backgroundColor: '#f8fafc' }}>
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

                                    <div className="card border-0 shadow-sm rounded p-4">
                                        <h6 className="fw-bold mb-4 text-dark">Location & Tracking</h6 >
                                        <div className="mb-3">
                                            <label className="form-label small fw-bold text-uppercase text-muted">Room / Location</label>
                                            <input name="room_location" type="text" className="form-control form-control-sm bg-light border-0" placeholder="Storage A" onChange={handleChange} />
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label small fw-bold text-uppercase text-muted">Assigned To</label>
                                            <input name="assigned_to" type="text" className="form-control form-control-sm bg-light border-0" placeholder="Employee Name" onChange={handleChange} />
                                        </div>
                                        <div className="mb-0">
                                            <label className="form-label small fw-bold text-uppercase text-muted">Purchase Date</label>
                                            <input name="purchase_date" type="date" className="form-control form-control-sm bg-light border-0" onChange={handleChange} />
                                        </div>
                                    </div>

                                    <div className="mt-4">
                                        <button 
                                            style={{ fontSize: '13px'}}
                                            type="submit" 
                                            disabled={loading} 
                                            className="btn bg-purple w-100 btn-sm shadow-sm fw-bold d-flex align-items-center justify-content-center"
                                        >
                                            {loading ? (
                                                <span className="spinner-border spinner-border-sm me-2"></span>
                                            ) : (
                                                <i className="bi bi-plus-lg me-2"></i>
                                            )}
                                            {loading ? "Processing..." : "Save New Item"}
                                        </button>
                                        <Link href="/Inventory/list" 
                                             style={{ fontSize: '13px'}}
                                            className="btn btn-link w-100 text-muted text-decoration-none mt-2 small">
                                            Cancel and return
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}