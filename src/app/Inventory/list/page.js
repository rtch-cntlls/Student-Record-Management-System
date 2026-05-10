'use client'

import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import Sidebar from "../../../components/sidebar";
import Header from "../../../components/header";
import Swal from "sweetalert2";
import EditModal from "./Edit";
import ViewModal from "./View";
import { createBrowserSupabaseClient  } from "@/utils/supabaseClient"; 
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function Inventory() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(null);
  const [viewId, setViewId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const [selectedItems, setSelectedItems] = useState([]);

  const [selectedCategory, setSelectedCategory] = useState("All");
  
  const [showExportDropdown, setShowExportDropdown] = useState(false);
  const dropdownRef = useRef(null);

  const totalItems = items.length;
  const countAvailable = items.filter(item => item.status === "Available").length;
  const countInUse = items.filter(item => item.status === "In Use").length;
  const countMaintenance = items.filter(item => item.status === "Maintenance").length;

  const supabase = createBrowserSupabaseClient ();
  const categories = ["All", ...new Set(items.map(item => item.category).filter(Boolean))];

  const getPercentage = (count) => 
    totalItems > 0 ? ((count / totalItems) * 100).toFixed(1) : 0;

  const percentAvailable = getPercentage(countAvailable);
  const percentInUse = getPercentage(countInUse);
  const percentMaintenance = getPercentage(countMaintenance);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const toggleSelectItem = (id) => {
    setSelectedItems(prev =>
      prev.includes(id) ? prev.filter(itemId => itemId !== id) : [...prev, id]
    );
  };
  
  const toggleSelectAll = () => {
    if (selectedItems.length === filteredItems.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(filteredItems.map(item => item.id));
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowExportDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('inventory')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setItems(data || []);
    } catch (err) {
      console.error("Failed to load inventory:", err.message);
      Swal.fire("Error", "Could not fetch inventory data", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const filteredItems = items.filter(item => {
    const matchesSearch = 
      item.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.id?.toString().includes(searchQuery);
      
    const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const exportToCSV = () => {
    setShowExportDropdown(false);
    if (filteredItems.length === 0) return Swal.fire("Info", "No data to export", "info");

    const headers = ["ID", "Name", "Category", "Quantity", "Price"];
    const rows = filteredItems.map(item => [item.id, item.name, item.category, item.quantity, item.price]);

    let csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + rows.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `inventory_${new Date().toLocaleDateString()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToPDF = () => {
    setShowExportDropdown(false);
    if (filteredItems.length === 0) return Swal.fire("Info", "No data to export", "info");
 
    const doc = new jsPDF();
    doc.text("Inventory Management Report", 14, 15);
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 22);
 
    const tableColumn = ["ID", "Item Name", "Category", "Stock", "Price"];
    const tableRows = filteredItems.map(item => [
      item.id, item.name, item.category, item.quantity, `P${Number(item.price).toLocaleString()}`
    ]);
 
    autoTable(doc, { head: [tableColumn], body: tableRows, startY: 25, theme: 'grid', headStyles: { fillColor: [13, 110, 253] } });
    doc.save(`inventory_report_${new Date().getTime()}.pdf`);
  };

  const handleDelete = async (id, name) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: `You are about to delete "${name}". This action cannot be undone!`,
      icon: "warning",
      iconColor: "#dc3545",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#dc3545",
      cancelButtonColor: "#6c757d",
      background: "#ffffff",
      customClass: {
        popup: 'rounded-4 border-0 shadow-lg',
        title: 'fw-bold fs-5',
        htmlContainer: 'text-muted small',
        confirmButton: 'btn btn-danger px-4',
        cancelButton: 'btn bg-purple px-4'
      }
    });

    if (result.isConfirmed) {
      try {
        const { error } = await supabase.from('inventory').delete().eq('id', id);
        if (error) throw error;
        setItems(prev => prev.filter(item => item.id !== id));
        Swal.fire({
          icon: 'success',
          title: 'Item Deleted',
          text: `The record for "${name}" has been successfully removed.`,
          background: '#ffffff',
          iconColor: '#6366f1',
          timer: 2000,
          timerProgressBar: true,
          showConfirmButton: false,
            customClass: {
              popup: 'rounded-4 border-0 shadow-lg',
              title: 'fw-bold fs-5',
              htmlContainer: 'text-muted small'
            }
          });
      } catch (error) {
        await Swal.fire({
          icon: 'error',
          title: 'Delete Failed',
          text: `Could not delete item: ${error.message}`,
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
      }
    }
  };

  const handleBulkDelete = async () => {
    const result = await Swal.fire({
      title: "Confirm Bulk Deletion",
      html: `You are about to delete <strong>${selectedItems.length}</strong> items. <br/><span class="text-danger small">This action is permanent and cannot be reversed!</span>`,
      icon: "warning",
      iconColor: "#dc3545",
      showCancelButton: true,
      confirmButtonText: "Yes, delete items",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#dc3545",
      cancelButtonColor: "#6c757d",
      background: "#ffffff",
      customClass: {
        popup: 'rounded-4 border-0 shadow-lg',
        title: 'fw-bold fs-5',
        htmlContainer: 'text-muted small',
        confirmButton: 'btn btn-danger px-4 mx-2',
        cancelButton: 'btn bg-purple px-4 mx-2'
      }
   });
  
    if (result.isConfirmed) {
      try {
        const { error } = await supabase
          .from('inventory')
          .delete()
          .in('id', selectedItems);
  
        if (error) throw error;
  
        setItems(prev => prev.filter(item => !selectedItems.includes(item.id)));
        setSelectedItems([]);
        Swal.fire({
          icon: 'success',
          title: 'Items Deleted',
          text: `Successfully removed ${selectedItems.length} items from inventory.`,
          background: '#ffffff',
          iconColor: '#6366f1',
          timer: 2000,
          timerProgressBar: true,
          showConfirmButton: false,
          customClass: {
            popup: 'rounded-4 border-0 shadow-lg',
            title: 'fw-bold fs-5',
            htmlContainer: 'text-muted small'
          }
        });
      } catch (error) {
        Swal.fire({
          icon: 'error',
          title: 'Action Failed',
          text: error.message,
          confirmButtonColor: '#dc3545',
          customClass: {
            popup: 'rounded-4 border-0 shadow-lg'
          }
        });
      }
    }
  };

  return (
    <div className="d-flex min-vh-100">
      <Sidebar />
      <div className="flex-grow-1 bg-light">
        <Header />
        
        <div className="p-4 p-md-4">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h5 className="fw-bold mb-0">Inventory Management</h5>
              <p className="text-muted small">Overview of your current stock and assets</p>
            </div>
            <div className="d-flex gap-2">
              <div className="dropdown" ref={dropdownRef} >
                <button 
                  className={`btn btn-sm bg-purple dropdown-toggle px-3 shadow-sm ${showExportDropdown ? 'show' : ''}`} 
                  style={{ fontSize: '12px'}}
                  type="button" 
                  onClick={() => setShowExportDropdown(!showExportDropdown)}  >
                  <i className="bi bi-download me-2"></i>Export
                </button>
                <ul className={`dropdown-menu dropdown-menu-end shadow-sm ${showExportDropdown ? 'show' : ''}`} style={{fontSize: '12px', display: showExportDropdown ? 'block' : 'none', position: 'absolute', right: 0 }}>
                  <li><button className="dropdown-item py-2" onClick={exportToCSV}><i className="bi bi-filetype-csv me-2 text-success"></i>Export as CSV</button></li>
                  <li><button className="dropdown-item py-2" onClick={exportToPDF}><i className="bi bi-file-pdf me-2 text-danger"></i>Export as PDF</button></li>
                </ul>
              </div>
              <Link href="/Inventory/list/Create">
                <button className="btn bg-purple btn-sm"
                style={{ fontSize: '12px'}}
                ><i className="bi bi-plus-lg me-2"></i>Add New Item</button>
              </Link>
            </div>
          </div>

          <div className="row g-3 mb-3">
            {[
              { label: "Available", count: countAvailable, percent: `${percentAvailable}%`, icon: "bi-check2-circle" },
              { label: "In Use", count: countInUse, percent: `${percentInUse}%`, icon: "bi-arrow-repeat" },
              { label: "Maintenance", count: countMaintenance, percent: `${percentMaintenance}%`, icon: "bi-wrench-adjustable" },
            ].map((card, idx) => (
              <div className="col-4" key={idx}>
                <div className="card border-0 h-100 transition-all shadow-sm rounded-3">
                  <div className="card-body p-3">
                    <div className="d-flex align-items-center mb-2">
                      <i className={`bi ${card.icon}`} style={{ fontSize: '0.9rem', color: '#000000' }}></i>
                      <span 
                        className="ms-2 text-uppercase fw-bold text-muted" 
                        style={{ fontSize: '0.65rem', letterSpacing: '0.05rem' }} >
                        {card.label}
                      </span>
                      <span 
                        className="ms-auto fw-medium" 
                        style={{ fontSize: '0.7rem', color: '#94a3b8' }} >
                        {card.percent}
                      </span>
                    </div>

                    <div className="d-flex align-items-end justify-content-between gap-2">
                      <div className="d-flex align-items-baseline gap-1">
                        <h4 className="fw-bold mb-0" style={{ color: '#1e293b', fontSize: '1.4rem' }}>
                          {card.count}
                        </h4>
                        <span className="text-muted" style={{ fontSize: '0.75rem' }}>units</span>
                      </div>

                      <div className="d-flex align-items-end gap-1 mb-1" style={{ height: '18px' }}>
                        <div style={{ width: '3px', height: '30%', backgroundColor: '#000000', opacity: 0.2, borderRadius: '1px' }}></div>
                        <div style={{ width: '3px', height: '70%', backgroundColor: '#000000', opacity: 0.8, borderRadius: '1px' }}></div>
                        <div style={{ width: '3px', height: '50%', backgroundColor: '#000000', opacity: 0.4, borderRadius: '1px' }}></div>
                        <div style={{ width: '3px', height: '100%', backgroundColor: '#000000', opacity: 0.9, borderRadius: '1px' }}></div>
                        <div style={{ width: '3px', height: '60%', backgroundColor: '#000000', opacity: 0.3, borderRadius: '1px' }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mb-3 d-flex justify-content-between align-items-center gap-2">
            <div className="d-flex gap-2 flex-grow-1">
              <div className="position-relative" style={{ maxWidth: "300px", width: "100%" }}>
                <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-2 text-muted" style={{ fontSize: '0.8rem' }}></i>
                <input 
                  type="text" 
                  className="form-control form-control-sm ps-4 shadow-sm border-0" 
                  placeholder="Search items..."
                  style={{fontSize: '0.8rem', height: '32px' }}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)} 
                />
              </div>

              <select 
                className="form-select form-select-sm shadow-sm text-uppercase border-0" 
                style={{ width: 'auto', minWidth: '120px', fontSize: '11px', height: '32px' }}
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)} >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div> 

            <div className="text-end">
              {selectedItems.length > 0 && (
                <button 
                  className="btn btn-danger btn-sm py-1 px-3 shadow-sm" 
                  style={{ fontSize: '11px'}}
                  onClick={handleBulkDelete} >
                  <i className="bi bi-trash me-1"></i>Delete ({selectedItems.length})
                </button>
              )}
            </div>
          </div>

          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-0">
              <div className="table-responsive">
                {selectedId && <EditModal itemId={selectedId} onClose={() => setSelectedId(null)} onRefresh={fetchInventory} />}
                {viewId && <ViewModal itemId={viewId} onClose={() => setViewId(null)} />}

                <table className="table align-middle mb-0">
                  <thead className="bg-light">
                    <tr>
                      <th className="ps-4">
                        <input 
                          type="checkbox" 
                          className="form-check-input"
                          checked={selectedItems.length === filteredItems.length && filteredItems.length > 0}
                          onChange={toggleSelectAll} />
                      </th>
                      <th className="text-uppercase fs-xs text-muted fw-semibold"></th>
                      <th className="py-3 text-uppercase fs-xs text-muted fw-semibold">Item Details</th>
                      <th className="py-3 text-uppercase fs-xs text-muted fw-semibold">Category</th>
                      <th className="py-3 text-uppercase fs-xs text-muted fw-semibold">Status</th>
                      <th className="py-3 text-uppercase fs-xs text-muted fw-semibold text-center">In Stock</th>
                      <th className="py-3 text-uppercase fs-xs text-muted fw-semibold">Entry Date</th>
                      <th className="pe-4 py-3 text-end text-uppercase text-muted fw-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr><td colSpan="8" className="text-center py-5 text-muted">Loading...</td></tr>
                    ) : filteredItems.length === 0 ? (
                      <tr>
                        <td colSpan="9" className="text-center py-5 text-muted">
                          <i className="bi bi-inbox fs-1 d-block mb-2 opacity-25"></i>
                          <p>{searchQuery ? "No items match your search." : "No items found."}</p>
                        </td>
                      </tr>
                    ) : filteredItems.map(item => (
                      <tr key={item.id} className={selectedItems.includes(item.id) ? "table-light" : ""}>
                        <td className="ps-4">
                          <input 
                            type="checkbox" 
                            className="form-check-input"
                            checked={selectedItems.includes(item.id)}
                            onChange={() => toggleSelectItem(item.id)}
                          />
                        </td>
                        <td className="ps-4">
                          <img src={item.image || "/placeholder.png"} alt={item.name} width={50} height={50} className="rounded object-fit-cover shadow-sm border" />
                        </td>
                        <td>
                          <div className="fw-bold text-dark">{item.name}</div>
                          <div className="text-muted small">ID: {item.id}</div>
                        </td>
                        <td>
                          <span className="badge bg-purple px-2 py-1 rounded-pill text-uppercase">{item.category}</span>
                        </td>
                        <td className="fw-medium">
                          <span className="badge bg-purple px-2 py-1 rounded-pill text-uppercase">{item.status}</span>
                        </td>
                        <td className="text-center">
                          <span className={`fw-bold ${item.quantity < 5 ? 'text-danger' : 'text-dark'}`}>{item.quantity}</span>
                        </td>
                        <td className="fw-medium">{formatDate(item.created_at)}</td>
                        <td className="pe-4 text-end">
                          <div className="btn-group btn-group-sm" role="group" aria-label="Item Actions">
                            <button 
                              onClick={() => setViewId(item.id)} 
                              className="btn btn-outline-secondary" 
                              title="View" >
                              <i className="bi bi-eye"></i>
                            </button>
                            <button 
                              onClick={() => setSelectedId(item.id)} 
                              className="btn btn-outline-secondary" 
                              title="Edit" >
                              <i className="bi bi-pencil"></i>
                            </button>
                            <button 
                              onClick={() => handleDelete(item.id, item.name)} 
                              className="btn btn-outline-secondary" 
                              title="Delete" >
                              <i className="bi bi-trash"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}