'use client'

import Sidebar from "../../../components/formSidebar";
import ViewModal from "./view";
import Header from "../../../components/header";
import { useStudentList } from "./useStudentList";
import EditModal from "./EditModal";

export default function StudentList() {
  const {
    router, loading, searchTerm, setSearchTerm, selectedSY, setSelectedSY,
    showModal, setShowModal, selectedDoc, sortOrder, setSortOrder,
    currentPage, setCurrentPage, uniqueSY, currentRecords, totalPages,
    totalCount, handleStatusChange, handleView, handlePrint, handleArchive,
    isEditModalOpen, setIsEditModalOpen, editingStudent, handleEditClick
  } = useStudentList();

  return (
    <div className="d-flex min-vh-100 bg-light">
      <Sidebar />
      <div className="d-flex flex-column flex-grow-1">
        <Header />
        
        <main className="flex-grow-1 p-3 p-lg-4">
          <div className="container-fluid p-0">
        
            <div className="row align-items-center mb-4">
              <div className="col-md-6">
                <div className="d-flex align-items-center gap-3 mb-1">
                  <h5 className="fw-bold text-custom mb-0">Student Records</h5>
                  <span className="badge rounded-pill bg-white border text-success px-3 shadow-sm">
                    {totalCount.toLocaleString()} Total
                  </span>
                </div>
                <p className="text-muted small mb-0">Manage and track student Form 137 documentation status.</p>
              </div>
              
              <div className="col-md-6 d-flex justify-content-md-end gap-2 mt-3 mt-md-0">
                <button  style={{ fontSize: '12px'}}
                  className="btn bg-purple border btn-sm px-3 d-flex align-items-center gap-2"
                  onClick={() => window.location.reload()} >
                  <i className="bi bi-arrow-clockwise"></i> Refresh
                </button>

                <button 
                  className="btn bg-purple btn-sm px-3 d-flex align-items-center gap-2" 
                    style={{ fontSize: '12px'}}
                    onClick={() => router.push('/Form137/list/Upload')} >
                     <i className="bi bi-arrow-up"></i>
                  <span>Import</span>
                </button>
               
                <button   style={{ fontSize: '12px' }}
                  className="btn bg-purple btn-sm px-3 d-flex align-items-center gap-2"
                  onClick={() => router.push('/Form137/list/Create')}  >
                  <i className="bi bi-plus-lg"></i> New Record
                </button>
              </div>
            </div>

            <div className="card border-0 mb-3 bg-light">
              <div className="card-body py-2 px-3"> 
                <div className="row g-2 align-items-center">
                  <div className="col-lg-4 col-md-5">
                    <div className="position-relative" style={{ maxWidth: "350px", width: "100%" }}>
                      <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
                      <input 
                        type="text" 
                        className="form-control ps-5 shadow-sm" 
                        placeholder="Filter by student name..."
                        style={{ borderRadius: '10px', fontSize: '0.9rem' }}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </div>
                  </div>
                  
                  <div className="col-lg-2 col-md-3">
                    <select 
                      className="form-select form-select-sm bg-light border" 
                      style={{ fontSize: '12px', height: '31px' }}
                      value={selectedSY} 
                      onChange={(e) => setSelectedSY(e.target.value)} >
                      <option value="">Year</option>
                      {uniqueSY.map(year => <option key={year} value={year}>{year}</option>)}
                    </select>
                  </div>

                </div>
              </div>
            </div>

            <div className="card border rounded-0 shadow-sm overflow-hidden">
              <div className="table-responsive" style={{ minHeight: '400px' }}>
                <table className="table align-middle mb-0">
                  <thead className="table-light border-bottom">
                    <tr>
                      <th className="ps-4 py-3 text-secondary small text-uppercase fw-bold" style={{ width: '40%' }}>
                        <div 
                          className="d-flex align-items-center gap-2 cursor-pointer" 
                          onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                          style={{ cursor: 'pointer' }}  >
                          Student Name
                          <i className={`bi bi-sort-alpha-${sortOrder === 'asc' ? 'down' : 'up-alt'} text-primary`}></i>
                        </div>
                      </th>
                      <th className="py-3 text-secondary small text-uppercase fw-bold text-center">S.Y. Graduated</th>
                      <th className="py-3 text-secondary small text-uppercase fw-bold">Status</th>
                      <th className="py-3 pe-4 text-secondary small text-uppercase fw-bold text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                  {loading ? (
                      <tr>
                        <td colSpan="5" className="py-5 border-0">
                          <div className="d-flex flex-column align-items-center justify-content-center py-5">
                            <div 
                              className="spinner-border text-primary-emphasis mb-3" 
                              style={{ width: '2.5rem', height: '2.5rem', borderWidth: '3px' }} 
                              role="status"
                            >
                              <span className="visually-hidden">Loading...</span>
                            </div>
                            <span className="text-muted fw-medium" style={{ fontSize: '13px', letterSpacing: '0.5px' }}>
                              Fetching records...
                            </span>
                          </div>
                        </td>
                      </tr>
                    ) : currentRecords.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="text-center py-5">
                          <div className="py-5">
                            <i className="bi bi-clock-history display-1 text-light-emphasis"></i>
                            <h5 className="mt-3 text-dark fw-semibold">No records found</h5>
                            <p className="text-muted small">Try adjusting your search or check back later.</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      currentRecords.map((student) => (
                        <tr key={student.id}>
                          <td className="ps-4 py-3">
                            <div className="d-flex align-items-center" onClick={() => handleEditClick(student)} style={{ cursor: 'pointer' }}>
                              <div className="bg-purple text-white d-none d-sm-flex align-items-center justify-content-center rounded-circle me-2 me-md-3"
                                  style={{ width: '30px', height: '30px', minWidth: '30px' }}>
                                {student.full_name?.[0].toUpperCase()}
                              </div>
                              <div>
                                <div className="fw-bold text-dark text-capitalize">{student.full_name?.toUpperCase()}</div>
                              </div>
                            </div>
                          </td>
                          <td className="text-center text-muted fw-medium">{student.sy_graduated || "N/A"}</td>
                          <td>
                            <span className={`badge rounded-pill px-3 py-2 ${
                              student.status === "Released" ? "bg-success-subtle text-success" : "bg-warning-subtle text-dark"
                            }`}>
                              <i className={`bi bi-circle-fill me-1 small ${student.status === "Released" ? "text-success" : "text-warning"}`}></i>
                              {student.status}
                            </span>
                          </td>
                          <td className="pe-4 text-end">
                            <div className="btn-group shadow-sm">
                              {student.form_137_url ? (
                                <>
                                  <button className="btn btn-white btn-sm" title="View" onClick={() => handleView(student.form_137_url)}>
                                    <i className="bi bi-eye"></i>
                                  </button>
                                  <button className="btn btn-white btn-sm" title="Print" onClick={() => handlePrint(student)}>
                                    <i className="bi bi-printer"></i>
                                  </button>
                                  <button className="btn btn-white btn-sm" title="Release" onClick={() => handleStatusChange(student)}>
                                    <i className="bi bi-send text-success"></i>
                                  </button>
                                  <button className="btn btn-white btn-sm" title="Archive" onClick={() => handleArchive(student.id)}>
                                    <i className="bi bi-trash text-danger"></i>
                                  </button>
                                </>
                              ) : (
                                <button 
                                  className="btn btn-custom border-secondary btn-sm px-3" style={{ fontSize: '12px' }}
                                  onClick={() => router.push(`/Form137/list/Update?id=${student.id}`)}  >
                                  <i className="bi bi-upload me-1"></i> Upload
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {!loading && totalPages > 1 && (
                <div className="card-footer bg-white border-top-0 py-3 px-3 d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
                  <small className="text-muted">Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong></small>
                  <nav>
                    <ul className="pagination pagination-sm mb-0 gap-1">
                      <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                        <button className="page-link border-0 bg-light text-dark px-3" onClick={() => setCurrentPage(p => Math.max(1, p - 1))}>Prev</button>
                      </li>
                      <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                        <button className="page-link border-0 bg-light text-dark px-3" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}>Next</button>
                      </li>
                    </ul>
                  </nav>
                </div>
              )}
            </div>
          </div>
        </main>

        <EditModal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} student={editingStudent} />
        <ViewModal isOpen={showModal} onClose={() => setShowModal(false)} docUrl={selectedDoc} />
      </div>
    </div>
  );
}