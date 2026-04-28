'use client'

import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import Sidebar from "../../../components/sidebar";
import Swal from "sweetalert2";
import EditModal from "./Edit";
import ViewModal from "./View";
import { createClient } from "@/utils/supabaseClient"; 
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable"

export default function Inventory() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(null);
  const [viewId, setViewId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
 
  const [showExportDropdown, setShowExportDropdown] = useState(false);
  const dropdownRef = useRef(null);

  const supabase = createClient();

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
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

  const filteredItems = items.filter(item => 
    item.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.id?.toString().includes(searchQuery)
  );

  const exportToCSV = () => {
    setShowExportDropdown(false);
    if (filteredItems.length === 0) return Swal.fire("Info", "No data to export", "info");

    const headers = ["ID", "Name", "Category", "Quantity", "Price"];
    const rows = filteredItems.map(item => [
      item.id,
      item.name,
      item.category,
      item.quantity,
      item.price
    ]);

    let csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n" 
      + rows.map(e => e.join(",")).join("\n");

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
      item.id,
      item.name,
      item.category,
      item.quantity,
      `P${Number(item.price).toLocaleString()}`
    ]);
  
    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 25,
      theme: 'grid',
      headStyles: { fillColor: [13, 110, 253] } 
    });
  
    doc.save(`inventory_report_${new Date().getTime()}.pdf`);
  };

  const handleDelete = async (id, name) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: `You are about to delete "${name}". This action cannot be undone!`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!"
    });

    if (result.isConfirmed) {
      try {
        const { error } = await supabase.from('inventory').delete().eq('id', id);
        if (error) throw error;
        setItems(prev => prev.filter(item => item.id !== id));
        Swal.fire("Deleted!", "Item removed successfully.", "success");
      } catch (error) {
        Swal.fire("Error!", error.message, "error");
      }
    }
  };

  return (
    <div className="d-flex min-vh-100">
      <Sidebar />
      <div className="flex-grow-1 p-4 p-md-5 bg-light">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h3 className="fw-bold mb-0">Inventory Management</h3>
            <p className="text-muted small">Overview of your current stock and assets</p>
          </div>
          <div className="d-flex gap-2">
            
            <div className="dropdown" ref={dropdownRef}>
              <button 
                className={`btn btn-outline-secondary dropdown-toggle px-3 shadow-sm ${showExportDropdown ? 'show' : ''}`} 
                type="button"
                onClick={() => setShowExportDropdown(!showExportDropdown)}
              >
                <i className="bi bi-download me-2"></i>Export
              </button>
              <ul className={`dropdown-menu dropdown-menu-end shadow-sm ${showExportDropdown ? 'show' : ''}`} 
                  style={{ display: showExportDropdown ? 'block' : 'none', position: 'absolute', right: 0 }}>
                <li>
                    <button className="dropdown-item py-2" onClick={exportToCSV}>
                        <i className="bi bi-filetype-csv me-2 text-success"></i>Export as CSV
                    </button>
                </li>
                <li>
                    <button className="dropdown-item py-2" onClick={exportToPDF}>
                        <i className="bi bi-file-pdf me-2 text-danger"></i>Export as PDF
                    </button>
                </li>
              </ul>
            </div>

            <Link href="/Inventory/list/Create">
              <button className="btn btn-primary px-4 shadow-sm">
                <i className="bi bi-plus-lg me-2"></i>Add New Item
              </button>
            </Link>
          </div>
        </div>

        <div className="mb-4">
          <div className="input-group shadow-sm rounded-3 overflow-hidden" style={{ maxWidth: '400px' }}>
            <span className="input-group-text bg-white border-end-0">
              <i className="bi bi-search text-muted"></i>
            </span>
            <input 
              type="text" 
              className="form-control border-start-0 ps-0" 
              placeholder="Search by name, category, or ID..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="card border-0 shadow-sm rounded-4">
          <div className="card-body p-0">
            <div className="table-responsive">
              {selectedId && (
                <EditModal
                  itemId={selectedId}
                  onClose={() => setSelectedId(null)}
                  onRefresh={fetchInventory}
                />
              )}
              {viewId && (
                <ViewModal 
                  itemId={viewId} 
                  onClose={() => setViewId(null)} 
                />
              )}

              <table className="table table-hover align-middle mb-0">
                <thead className="bg-light">
                  <tr>
                    <th className="ps-4 py-3 text-uppercase fs-xs text-muted fw-semibold">Image</th>
                    <th className="py-3 text-uppercase fs-xs text-muted fw-semibold">Item Details</th>
                    <th className="py-3 text-uppercase fs-xs text-muted fw-semibold">Category</th>
                    <th className="py-3 text-uppercase fs-xs text-muted fw-semibold text-center">In Stock</th>
                    <th className="py-3 text-uppercase fs-xs text-muted fw-semibold">Price</th>
                    <th className="py-3 text-uppercase fs-xs text-muted fw-semibold">Entry Date</th>
                    <th className="pe-4 py-3 text-end text-uppercase text-muted fw-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan="7" className="text-center py-5 text-muted">Loading...</td></tr>
                  ) : filteredItems.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="text-center py-5 text-muted">
                        <i className="bi bi-inbox fs-1 d-block mb-2 opacity-25"></i>
                        <p>{searchQuery ? "No items match your search." : "No items found."}</p>
                      </td>
                    </tr>
                  ) : filteredItems.map(item => (
                    <tr key={item.id}>
                      <td className="ps-4">
                        <img 
                          src={item.image || "/placeholder.png"} 
                          alt={item.name} 
                          width={50} height={50} 
                          className="rounded object-fit-cover shadow-sm border"
                        />
                      </td>
                      <td>
                        <div className="fw-bold text-dark">{item.name}</div>
                        <div className="text-muted small">ID: {item.id}</div>
                      </td>
                      <td>
                        <span className="badge bg-info-subtle text-info px-2 py-1 rounded-pill">
                          {item.category}
                        </span>
                      </td>
                      <td className="text-center">
                        <span className={`fw-bold ${item.quantity < 5 ? 'text-danger' : 'text-dark'}`}>
                          {item.quantity} 
                        </span>
                      </td>
                      <td className="fw-medium">
                        ₱{Number(item.price).toLocaleString()}
                      </td>
                      <td className="fw-medium">
                        {formatDate(item.created_at)}
                      </td>
                      <td className="pe-4 text-end">
                        <div className="d-flex justify-content-end gap-2">
                          <button onClick={() => setViewId(item.id)} className="btn btn-sm btn-outline-secondary">
                            <i className="bi bi-eye"></i> View
                          </button>
                          <button onClick={() => setSelectedId(item.id)} className="btn btn-sm btn-outline-primary">
                            <i className="bi bi-pencil"></i> Edit
                          </button>
                          <button onClick={() => handleDelete(item.id, item.name)} className="btn btn-sm btn-outline-danger">
                            <i className="bi bi-trash"></i> Delete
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
  );
}