'use client'

import { useState } from "react";
import Sidebar from "../../../../components/sidebar";
import Header from "../../../../components/header";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient";

export default function Create() {
    const router = useRouter();
    const [form, setForm] = useState({
        name: "",
        category: "",
        description: "",
        quantity: 0,
        price: 0,
        unit: "",
        room_location: "",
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
            const supabase = createBrowserSupabaseClient();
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
                    room_location: form.room_location,
                    supplier: form.supplier,
                    purchase_date: form.purchase_date || null,
                    image: imageUrl 
                }])
                .select();
    
            if (error) throw error;
    
            await Swal.fire({
                icon: 'success',
                title: 'Item Added Successfully',
                text: `A new record for ${form.name} has been securely added to the inventory.`,
                background: '#ffffff',
                iconColor: '#6f42c1',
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
        <div className="d-flex min-vh-100 bg-light">
            <Sidebar />
            <div className="flex-grow-1 d-flex flex-column">
                <Header />
                
                <main className="p-4 container-fluid flex-grow-1" style={{ maxWidth: "1300px" }}>

                    <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-4">
                        <div>
                            <h5 className="fw-bold text-dark mb-1">Create New Asset Item</h5>
                            <p className="text-muted small mb-0">Register and configure a new inventory logs.</p>
                        </div>
                        <button className="btn btn-custom border-secondary btn-sm px-4"
                            onClick={() => router.back()}
                            style={{ fontSize: '12px' }} >
                            <i className="bi bi-arrow-left me-1"></i> 
                            <span>Back</span>
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="row g-4">

                            <div className="col-lg-8">
                                <div className="card border-0 shadow-sm rounded-3 bg-white mb-4">
                                    <div className="card-body p-4">
                                        <div className="border-bottom pb-2 mb-4">
                                            <h6 className="fw-bold text-uppercase tracking-wider text-secondary mb-1" style={{ fontSize: '12px' }}>General Specification Data</h6>
                                            <p className="text-muted small mb-0">Core catalog properties and identifying names.</p>
                                        </div>
                                        
                                        <div className="mb-4">
                                            <label className="form-label text-dark fw-semibold mb-1" style={{ fontSize: '12px' }}>Asset Identifier Name</label>
                                            <input 
                                                name="name" 
                                                type="text" 
                                                className="form-control form-control-sm shadow-sm-hover" 
                                                placeholder="e.g., MacBook Pro M3 Max 16-inch" 
                                                required 
                                                onChange={handleChange} 
                                            />
                                        </div>

                                        <div className="mb-4">
                                            <label className="form-label text-dark fw-semibold mb-1" style={{ fontSize: '12px' }}>Technical Description Logs</label>
                                            <textarea 
                                                name="description" 
                                                className="form-control form-control-sm shadow-sm-hover" 
                                                rows={4} 
                                                placeholder="Detail custom configuration specs, serial keys or model breakdown parameters..." 
                                                onChange={handleChange}
                                            ></textarea>
                                        </div>

                                        <div className="mb-2">
                                            <label className="form-label text-dark fw-semibold mb-1" style={{ fontSize: '12px' }}>Classification Category Mapping</label>
                                            <select 
                                                name="category" 
                                                className="form-select  shadow-sm-hover"
                                                style={{ fontSize: '14px' }}
                                                onChange={handleChange}
                                                required  >
                                                <option value="">Select organizational tracking taxonomy...</option>
                                                <optgroup label="Technology & Hardware">
                                                    <option value="it & computing">IT & Computing Resources</option>
                                                    <option value="av equipment">A/V & Multimedia Items</option>
                                                </optgroup>
                                                <optgroup label="Furniture & Structural">
                                                    <option value="furniture">Office / Room Furniture</option>
                                                    <option value="maintenance">Facility Maintenance Machinery</option>
                                                </optgroup>
                                                <optgroup label="Educational Infrastructure">
                                                    <option value="teaching materials">Curriculum Instruction Guides</option>
                                                    <option value="office & stationery">Stationery & Office Staples</option>
                                                    <option value="science & lab">Lab & Science Equipment</option>
                                                    <option value="sports &p e">Physical Education Assets</option>
                                                </optgroup>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                <div className="card border-0 shadow-sm rounded-3 bg-white">
                                    <div className="card-body p-4">
                                        <div className="border-bottom pb-2 mb-4">
                                            <h6 className="fw-bold text-uppercase tracking-wider text-secondary mb-1" style={{ fontSize: '12px' }}>Financial Valuation & Supply Capacity</h6>
                                            <p className="text-muted small mb-0">Record physical sizing rules and procurement calculations.</p>
                                        </div>
                                        
                                        <div className="row g-3">
                                            <div className="col-md-4">
                                                <label className="form-label text-dark fw-semibold mb-1" style={{ fontSize: '12px' }}>Quantity Count</label>
                                                <input name="quantity" type="number" min="0" placeholder="0" className="form-control shadow-sm-hover" onChange={handleChange} />
                                            </div>
                                            <div className="col-md-4">
                                                <label className="form-label text-dark fw-semibold mb-1" style={{ fontSize: '12px' }}>Storage Unit Matrix</label>
                                                <input name="unit" type="text" className="form-control shadow-sm-hover" placeholder="e.g., pcs, boxes, sets" onChange={handleChange} />
                                            </div>
                                            <div className="col-md-4">
                                                <label className="form-label text-dark fw-semibold mb-1" style={{ fontSize: '12px' }}>Unit Value Cost</label>
                                                <div className="input-group border rounded-2 shadow-sm-hover overflow-hidden">
                                                    <span className="input-group-text border-0 bg-light fw-bold text-secondary">₱</span>
                                                    <input name="price" type="number" step="0.01" min="0" placeholder="0.00" className="form-control form-control-smborder-0 bg-white" onChange={handleChange} />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="col-lg-4 d-flex flex-column gap-4">

                                <div className="card border-0 shadow-sm rounded-3 bg-white">
                                    <div className="card-body p-4">
                                        <h6 className="fw-bold text-dark mb-3" style={{ fontSize: '14px' }}>Asset Verification Photo</h6>
                                        <div 
                                            className="position-relative border-2 rounded-3 d-flex flex-column align-items-center justify-content-center overflow-hidden transition-all" 
                                            style={{ borderStyle: 'dashed', borderColor: '#d1d5db', minHeight: '190px', backgroundColor: '#f9fafb' }}>
                                            {preview ? (
                                                <>
                                                    <img src={preview} alt="Upload preview rendering" className="w-100 h-100 position-absolute" style={{ objectFit: 'cover' }} />
                                                    <div className="position-absolute top-0 end-0 m-2">
                                                        <button 
                                                            type="button" 
                                                            className="btn btn-sm btn-dark shadow rounded-2 px-2.5 py-1 text-white opacity-90-hover"
                                                            style={{ fontSize: '11px' }}
                                                            onClick={() => {setPreview(null); setFile(null);}}
                                                        >
                                                            <i className="bi bi-trash3 me-1"></i>Reset
                                                        </button>
                                                    </div>
                                                </>
                                            ) : (
                                                <label htmlFor="itemImage" className="text-center p-4 w-100 m-0" style={{ cursor: 'pointer' }}>
                                                    <div className="mb-2">
                                                        <i className="bi bi-cloud-arrow-up fs-2"></i>
                                                    </div>
                                                    <span className="d-block fw-bold text-dark mb-1" style={{ fontSize: '12px' }}>Select Device Asset Image</span>
                                                    <span className="text-muted d-block" style={{ fontSize: '11px' }}>Supports standard PNG or JPG files up to 5MB</span>
                                                    <input type="file" className="d-none" id="itemImage" accept="image/*" onChange={handleFileChange} />
                                                </label>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="card border-0 shadow-sm rounded-3 bg-white">
                                    <div className="card-body p-4">
                                        <div className="border-bottom pb-2 mb-3">
                                            <h6 className="fw-bold text-dark mb-0" style={{ fontSize: '14px' }}>Logistics Mapping</h6>
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label text-dark fw-semibold mb-1" style={{ fontSize: '12px' }}>Physical Room / Zone Designation</label>
                                            <input name="room_location" type="text" className="form-control form-control-sm shadow-sm-hover" placeholder="e.g., Server Room Terminal B" onChange={handleChange} />
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label text-dark fw-semibold mb-1" style={{ fontSize: '12px' }}>Contracted Enterprise Supplier</label>
                                            <input name="supplier" type="text" className="form-control form-control-sm shadow-sm-hover" placeholder="e.g., Global Tech Distribution Inc." onChange={handleChange} />
                                        </div>
                                        <div className="mb-0">
                                            <label className="form-label text-dark fw-semibold mb-1" style={{ fontSize: '12px' }}>Acquisition Intake Date</label>
                                            <input name="purchase_date" type="date" className="form-control form-control-sm shadow-sm-hover" onChange={handleChange} />
                                        </div>
                                    </div>
                                </div>

                                <div className="card border-0 bg-transparent p-0 mt-2">
                                    <button 
                                        type="submit" 
                                        disabled={loading} 
                                        className="btn bg-purple w-100 py-2.5 shadow-sm text-white fw-semibold d-inline-flex align-items-center justify-content-center gap-2 rounded-2" 
                                        style={{fontSize: '14px', transition: 'all 0.15s ease' }}
                                    >
                                        {loading ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                                                <span>Registering New Asset...</span>
                                            </>
                                        ) : (
                                            <>
                                                <i className="bi bi-file-earmark-plus fs-6"></i>
                                                <span>Commit & Save New Item</span>
                                            </>
                                        )}
                                    </button>
                                    
                                    <Link href="/Inventory/list" 
                                        className="btn btn-link w-100 text-secondary text-decoration-none mt-2 small fw-semibold"
                                        style={{ fontSize: '12px' }} >
                                        Discard and return
                                    </Link>
                                </div>

                            </div>
                        </div>
                    </form>
                </main>
            </div>
        </div>
    );
}