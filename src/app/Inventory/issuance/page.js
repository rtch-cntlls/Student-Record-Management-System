'use client'

import { useEffect, useState } from "react";
import Sidebar from "../../../components/sidebar";
import Header from "../../../components/header";
import Swal from "sweetalert2";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient"; 
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function IssuancePage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDept, setSelectedDept] = useState("All");
  
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const router = useRouter();
  const supabase = createBrowserSupabaseClient();

  const departments = ["All", ...new Set(items.map(item => item.department).filter(Boolean))];

  const fetchIssuance = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('issuance') 
        .select(`
          id, 
          inventory_id,
          borrower_name, 
          department, 
          issue_date, 
          due_date, 
          status,
          inventory ( name, image )
        `)
        .eq('status', 'Issued')
        .order('due_date', { ascending: true });
  
      if (error) throw error;
      setItems(data || []);
    } catch (err) {
      console.error("Error:", err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchIssuance(); }, []);

  const filteredItems = items.filter(item => {
    const matchesSearch = item.borrower_name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.inventory?.name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = selectedDept === "All" || item.department === selectedDept;
    return matchesSearch && matchesDept;
  });

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredItems.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredItems.length / itemsPerPage);

  const handleReturn = async (id, inventoryId) => {
    const { isConfirmed } = await Swal.fire({
      title: "Confirm Item Return",
      text: "By checking this in, you confirm the item has been inspected and is in good condition.",
      icon: "question",
      iconColor: "#6366f1",
      showCancelButton: true,
      confirmButtonText: "Yes, Confirm",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#0a2455", 
      cancelButtonColor: "#d33",
      background: "#ffffff",
      reverseButtons: true,
      customClass: {
        popup: "rounded-4 border-0 shadow-lg",
        title: "fw-bold fs-5 text-dark",
        htmlContainer: "text-muted small",
      },
      buttonsStyling: true 
    });

    if (isConfirmed) {
      try {
        const { error: issuanceError } = await supabase
          .from('issuance')
          .update({ status: 'Returned' })
          .eq('id', id);

        if (issuanceError) throw issuanceError;

        const { error: inventoryError } = await supabase
          .from('inventory')
          .update({ status: 'Available' })
          .eq('id', inventoryId);

        if (inventoryError) throw inventoryError;

        Swal.fire({
          icon: 'success',
          iconColor: '#22c55e',
          title: 'Return Processed',
          html: 'The item has been successfully restored to the inventory.',
          background: '#ffffff',
          timer: 3000,
          timerProgressBar: true,
          showConfirmButton: false,
          padding: '2rem',
          customClass: {
            popup: 'rounded-5 border-0 shadow-lg',
            title: 'fw-bold fs-4 text-dark',
            htmlContainer: 'text-secondary mt-2'
          }
        });
        fetchIssuance();
      } catch (err) {
        console.error("Error returning item:", err.message);
        Swal.fire("Error", "Failed to update record: " + err.message, "error");
      }
    }
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedDept]);

  return (
    <div className="d-flex min-vh-100">
      <Sidebar />
      <div className="flex-grow-1 bg-light">
        <Header />
        
        <div className="p-4">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <div>
              <h5 className="fw-bold mb-0">Issuance & Borrowing</h5>
              <p className="text-muted small">Track school assets currently in possession of staff/students</p>
            </div>
           
            <Link href="/Inventory/issuance/Create">
             <button className="btn bg-purple btn-sm shadow-sm" style={{fontSize: '12px'}}>
                <i className="bi bi-plus-circle me-2"></i>New Issue Request
            </button>
            </Link>
          </div>

          <div className="d-flex gap-2 mb-3">
            <div className="position-relative" style={{ maxWidth: "300px", width: "100%" }}>
              <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-2 text-muted"></i>
              <input 
                type="text" 
                className="form-control form-control-sm ps-4 border-0 shadow-sm" 
                placeholder="Search borrower or item..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <select 
              className="form-select form-select-sm border-0 shadow-sm w-auto"
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
            >
              {departments.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          <div className="card border-0 shadow-sm rounded-0 overflow-hidden">
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead className="bg-light">
                  <tr>
                    <th className="ps-4 py-3 text-muted small fw-bold">ITEM</th>
                    <th className="py-3 text-muted small fw-bold">BORROWER</th>
                    <th className="py-3 text-muted small fw-bold">DEPARTMENT</th>
                    <th className="py-3 text-muted small fw-bold">DUE DATE</th>
                    <th className="py-3 text-muted small fw-bold text-end pe-4">ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                      <tr><td colSpan="8" className="text-center py-5 text-muted">Loading...</td></tr>
                    ) : currentItems.length === 0 ? (
                      <tr>
                        <td colSpan="9" className="text-center py-5 text-muted">
                          <i className="bi bi-inbox fs-1 d-block mb-2 opacity-25"></i>
                          <p>{searchQuery ? "No items match your search." : "No items found."}</p>
                        </td>
                      </tr>
                  ) : currentItems.map(item => {
                    const isOverdue = new Date(item.due_date) < new Date();
                    return (
                      <tr key={item.id}>
                        <td className="ps-4">
                          <div className="d-flex align-items-center">
                            <img src={item.inventory?.image || "/placeholder.png"} width={40} className="rounded me-3 border" />
                            <span className="fw-bold">{item.inventory?.name}</span>
                          </div>
                        </td>
                        <td>{item.borrower_name}</td>
                        <td><span className="badge bg-light text-dark border">{item.department}</span></td>
                        <td>
                          <span className={`fw-bold ${isOverdue ? 'text-danger' : ''}`}>
                            {new Date(item.due_date).toLocaleDateString()}
                            {isOverdue && <i className="bi bi-exclamation-circle ms-1"></i>}
                          </span>
                        </td>
                        <td className="pe-4 text-end">
                          <button 
                            onClick={() => handleReturn(item.id, item.inventory_id)}
                            className="btn btn-sm btn-outline-success rounded-pill px-3">
                            Return
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {!loading && totalPages > 1 && (
              <div className="card-footer bg-white border-top-0 py-3 px-3 d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
                <small className="text-muted">Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong></small>
                <nav>
                  <ul className="pagination pagination-sm mb-0 gap-1">
                    <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                      <button 
                        className="page-link border-0 bg-light text-dark px-3 rounded" 
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      >
                        Prev
                      </button>
                    </li>
                    <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                      <button 
                        className="page-link border-0 bg-light text-dark px-3 rounded" 
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      >
                        Next
                      </button>
                    </li>
                  </ul>
                </nav>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}