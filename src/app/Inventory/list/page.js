'use client';

import Link from "next/link";
import Sidebar from "../../../components/sidebar";
import Header from "../../../components/header";
import EditModal from "./Edit";
import ViewModal from "./View";
import { useInventory } from "../../hooks/useInventory";

export default function Inventory() {
  const {
    filteredItems, loading, searchQuery, setSearchQuery, selectedCategory, setSelectedCategory,
    categories, selectedItems, showExportDropdown,
    setShowExportDropdown, dropdownRef, selectedId, setSelectedId,
    viewId, setViewId, toggleSelectItem, toggleSelectAll,
    handleCSVExport, handlePDFExport, handleDelete, handleBulkDelete, refreshData
  } = useInventory();

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="d-flex min-vh-100">
      <Sidebar />
      <div className="flex-grow-1 bg-light">
        <Header />
        
        <div className="p-4 p-md-4">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <div>
              <h5 className="fw-bold mb-0 text-custom">
                <i className="bi bi-boxes me-2"></i>
                Inventory Management</h5>
              <p className="text-muted small">Overview of your current stock and assets</p>
            </div>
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
                onChange={(e) => setSelectedCategory(e.target.value)}>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div> 
            <div className="d-flex gap-2">
              <div className="dropdown" ref={dropdownRef}>
                <button 
                  className={`btn btn-sm bg-purple dropdown-toggle px-3 shadow-sm ${showExportDropdown ? 'show' : ''}`} 
                  style={{ fontSize: '12px'}}
                  type="button" 
                  onClick={() => setShowExportDropdown(!showExportDropdown)}>
                  <i className="bi bi-download me-2"></i>Export
                </button>
                <ul className={`dropdown-menu dropdown-menu-end shadow-sm ${showExportDropdown ? 'show' : ''}`} style={{fontSize: '12px', display: showExportDropdown ? 'block' : 'none', position: 'absolute', right: 0 }}>
                  <li><button className="dropdown-item py-2" onClick={handleCSVExport}><i className="bi bi-filetype-csv me-2 text-success"></i>Export as CSV</button></li>
                  <li><button className="dropdown-item py-2" onClick={handlePDFExport}><i className="bi bi-file-pdf me-2 text-danger"></i>Export as PDF</button></li>
                </ul>
              </div>
              <Link href="/Inventory/list/Create">
                <button className="btn bg-purple btn-sm" style={{ fontSize: '12px'}}>
                  <i className="bi bi-plus-lg me-2"></i>Add New Item
                </button>
              </Link>
            </div>
            <div className="text-end">
              {selectedItems.length > 0 && (
                <button 
                  className="btn btn-danger btn-sm py-1 px-3 shadow-sm" 
                  style={{ fontSize: '11px'}}
                  onClick={handleBulkDelete}>
                  <i className="bi bi-trash me-1"></i>Delete ({selectedItems.length})
                </button>
              )}
            </div>

          </div>

          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-0">
              <div className="table-responsive">
                {selectedId && <EditModal itemId={selectedId} onClose={() => setSelectedId(null)} onRefresh={refreshData} />}
                {viewId && <ViewModal itemId={viewId} onClose={() => setViewId(null)} />}

                <table className="table align-middle mb-0">
                  <thead className="bg-light">
                    <tr>
                      <th className="ps-4">
                        <input 
                          type="checkbox" 
                          className="form-check-input"
                          checked={selectedItems.length === filteredItems.length && filteredItems.length > 0}
                          onChange={toggleSelectAll} 
                        />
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
                        <td colSpan="8" className="text-center py-5 text-muted">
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
                            <button onClick={() => setViewId(item.id)} className="btn btn-outline-secondary" title="View">
                              <i className="bi bi-eye"></i>
                            </button>
                            <button onClick={() => setSelectedId(item.id)} className="btn btn-outline-secondary" title="Edit">
                              <i className="bi bi-pencil"></i>
                            </button>
                            <button onClick={() => handleDelete(item.id, item.name)} className="btn btn-outline-secondary" title="Delete">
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