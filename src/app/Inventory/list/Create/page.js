'use client'

import { useState, useEffect } from "react";
import Sidebar from "../../../../components/sidebar";
import Header from "../../../../components/header";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient";

export default function Create() {
    const router = useRouter();
    const supabase = createBrowserSupabaseClient();

    const [form, setForm] = useState({
        name: "",
        category: "",
        description: "",
        quantity: 0,
        price: 0,
        unit: "",
        room_location: "",
        supplier_id: "", 
        purchase_date: "",
        po_reference: "" 
    });

    const [suppliers, setSuppliers] = useState([]);
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        async function fetchDependencies() {
            const { data, error } = await supabase
                .from('suppliers')
                .select('id, name')
                .order('name', { ascending: true });
            
            if (!error && data) setSuppliers(data);
        }
        fetchDependencies();
    }, []);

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

            let generatedProcurementId = null;
            if (form.po_reference || form.supplier_id) {
                const calculatedTotal = parseInt(form.quantity || 0) * parseFloat(form.price || 0);
                
                const { data: procData, error: procError } = await supabase
                    .from('procurement_logs')
                    .insert([{
                        supplier_id: form.supplier_id ? parseInt(form.supplier_id) : null,
                        reference_number: form.po_reference || `AUTO-PO-${Date.now()}`,
                        total_cost: calculatedTotal,
                        procurement_date: form.purchase_date || new Date().toISOString().split('T')[0]
                    }])
                    .select('id')
                    .single();

                if (procError) throw procError;
                generatedProcurementId = procData.id;
            }
  
            const { error: inventoryError } = await supabase
                .from('inventory')
                .insert([{
                    name: form.name,
                    category: form.category,
                    description: form.description,
                    quantity: parseInt(form.quantity) || 0,
                    price: parseFloat(form.price) || 0,
                    unit: form.unit,
                    room_location: form.room_location,
                    supplier_id: form.supplier_id ? parseInt(form.supplier_id) : null,
                    procurement_id: generatedProcurementId, 
                    purchase_date: form.purchase_date || null,
                    image: imageUrl 
                }]);
    
            if (inventoryError) throw inventoryError;
    
            await Swal.fire({
                icon: 'success',
                title: 'Item Registered Successfully',
                text: `${form.name} added to stock and tracked in procurement records.`,
                iconColor: '#6f42c1',
                timer: 2500,
                showConfirmButton: false,
                customClass: { popup: 'rounded-4 border-0 shadow-lg' }
            });
            
            router.push("/Inventory/list");
    
        } catch (error) {
            console.error("Pipeline failure:", error.message);
            Swal.fire({
                icon: 'error',
                title: 'Action Failed',
                text: `Unable to process request: ${error.message}`,
                confirmButtonColor: '#dc3545',
                customClass: { popup: 'rounded-4 border-0 shadow-lg' }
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
                            <p className="text-muted small mb-0">Register and configure automated tracking assets.</p>
                        </div>
                        <button className="btn btn-light border btn-sm px-4" onClick={() => router.back()}>
                            <i className="bi bi-arrow-left me-1"></i> Back
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="row g-4">

                            <div className="col-lg-8">
                                <div className="card border-0 shadow-sm rounded-3 bg-white mb-4">
                                    <div className="card-body p-4">
                                        <div className="border-bottom pb-2 mb-4">
                                            <h6 className="fw-bold text-uppercase text-secondary mb-1" style={{ fontSize: '11px' }}>General Specification Data</h6>
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label text-dark fw-semibold mb-1" style={{ fontSize: '12px' }}>Asset Identifier Name</label>
                                            <input name="name" type="text" className="form-control form-control-sm" placeholder="e.g., MacBook Pro M3" required onChange={handleChange} />
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label text-dark fw-semibold mb-1" style={{ fontSize: '12px' }}>Technical Description Logs</label>
                                            <textarea name="description" className="form-control form-control-sm" rows={3} placeholder="Configuration logs..." onChange={handleChange}></textarea>
                                        </div>
                                        <div>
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
                                            <h6 className="fw-bold text-uppercase text-secondary mb-1" style={{ fontSize: '11px' }}>Financial Valuation & Supply Capacity</h6>
                                        </div>
                                        <div className="row g-3">
                                            <div className="col-md-4">
                                                <label className="form-label text-dark fw-semibold mb-1" style={{ fontSize: '12px' }}>Quantity Count</label>
                                                <input name="quantity" type="number" min="0" className="form-control form-control-sm" onChange={handleChange} required />
                                            </div>
                                            <div className="col-md-4">
                                                <label className="form-label text-dark fw-semibold mb-1" style={{ fontSize: '12px' }}>Storage Unit Matrix</label>
                                                <input name="unit" type="text" className="form-control form-control-sm" placeholder="pcs" onChange={handleChange} required />
                                            </div>
                                            <div className="col-md-4">
                                                <label className="form-label text-dark fw-semibold mb-1" style={{ fontSize: '12px' }}>Unit Value Cost</label>
                                                <div className="input-group input-group-sm border rounded-2 overflow-hidden">
                                                    <span className="input-group-text border-0 bg-light fw-bold text-secondary">₱</span>
                                                    <input name="price" type="number" step="0.01" min="0" className="form-control border-0 bg-white" onChange={handleChange} required />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="col-lg-4 d-flex flex-column gap-4">

                                <div className="card border-0 shadow-sm rounded-3 bg-white">
                                    <div className="card-body p-4">
                                        <h6 className="fw-bold text-dark mb-3" style={{ fontSize: '13px' }}>Asset Verification Photo</h6>
                                        <div className="position-relative border-2 rounded-3 d-flex flex-column align-items-center justify-content-center overflow-hidden" style={{ borderStyle: 'dashed', borderColor: '#d1d5db', minHeight: '160px', backgroundColor: '#f9fafb' }}>
                                            {preview ? (
                                                <>
                                                    <img src={preview} alt="Preview" className="w-100 h-100 position-absolute" style={{ objectFit: 'cover' }} />
                                                    <button type="button" className="btn btn-sm btn-dark position-absolute top-0 end-0 m-2" onClick={() => {setPreview(null); setFile(null);}}>Reset</button>
                                                </>
                                            ) : (
                                                <label htmlFor="itemImage" className="text-center p-3 w-100 m-0" style={{ cursor: 'pointer' }}>
                                                    <i className="bi bi-cloud-arrow-up fs-3 text-muted"></i>
                                                    <span className="d-block text-dark fw-semibold small mt-1">Upload File</span>
                                                    <input type="file" className="d-none" id="itemImage" accept="image/*" onChange={handleFileChange} />
                                                </label>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="card border-0 shadow-sm rounded-3 bg-white">
                                    <div className="card-body p-4">
                                        <div className="border-bottom pb-2 mb-3">
                                            <h6 className="fw-bold text-dark mb-0" style={{ fontSize: '13px' }}>Procurement & Logistics Mapping</h6>
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label text-dark fw-semibold mb-1" style={{ fontSize: '12px' }}>Physical Room / Zone Designation</label>
                                            <input name="room_location" type="text" className="form-control form-control-sm" placeholder="e.g., Server Room Terminal B" onChange={handleChange} />
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label text-dark fw-semibold mb-1" style={{ fontSize: '12px' }}>Active Enterprise Supplier</label>
                                            <select name="supplier_id" className="form-select form-select-sm" onChange={handleChange} required>
                                                <option value="">Select verified source vendor...</option>
                                                {suppliers.map(sup => (
                                                    <option key={sup.id} value={sup.id}>{sup.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label text-dark fw-semibold mb-1" style={{ fontSize: '12px' }}>P.O. Reference Code</label>
                                            <input name="po_reference" type="text" className="form-control form-control-sm" placeholder="Invoice or P.O. Number" onChange={handleChange} />
                                        </div>
                                        <div className="mb-0">
                                            <label className="form-label text-dark fw-semibold mb-1" style={{ fontSize: '12px' }}>Acquisition Intake Date</label>
                                            <input name="purchase_date" type="date" className="form-control form-control-sm" onChange={handleChange} />
                                        </div>
                                    </div>
                                </div>

                                <div className="card border-0 bg-transparent p-0">
                                    <button type="submit" disabled={loading} className="btn bg-purple w-100 py-2 text-white fw-semibold">
                                        {loading ? "Processing Pipeline Insertion..." : "Commit & Save New Item"}
                                    </button>
                                    <Link href="/Inventory/list" className="btn btn-link w-100 text-secondary text-decoration-none mt-1 small">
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