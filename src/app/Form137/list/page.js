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
    <div className="d-flex min-vh-100">
      <Sidebar />
      <div className="d-flex flex-column flex-grow-1 bg-light">
        <Header />
        <main className="flex-grow-1 p-lg-4">
          <div className="mx-auto">
            <div className="d-flex justify-content-between align-items-end mb-3">
              <div>
                <div className="d-flex align-items-center gap-2 mb-1">
                  <h5 className="fw-bold text-custom mb-0">Student Records</h5>
                  <span className="badge bg-light text-muted border rounded-pill fw-normal px-3">
                    {totalCount} Records Found
                  </span>
                </div>
                <p className="text-muted small mb-0">Overview of all student Form 137 documents.</p>
              </div>
            </div>

            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
              <div className="d-flex gap-2 flex-grow-1" style={{ maxWidth: "650px" }}>
                <div className="input-group shadow-sm border rounded-pill overflow-hidden" 
                  style={{ maxWidth: "450px", backgroundColor: "#fff", transition: "all 0.2s ease" }}>

                  <span className="input-group-text bg-white border-0 pe-1 ps-3">
                    <i className="bi bi-search text-muted" style={{ fontSize: '0.85rem' }}></i>
                  </span>

                  <input  type="text"  className="form-control border-0 shadow-none"
                    placeholder="Search anything..."  style={{   fontSize: '13px' }}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}  /> 
                  {searchTerm && (
                    <button 
                      className="btn btn-link border-0 pe-3 text-decoration-none" 
                      onClick={() => setSearchTerm("")}
                      style={{ transition: "transform 0.2s" }}
                      onMouseOver={(e) => e.currentTarget.style.transform = "scale(1.1)"}
                      onMouseOut={(e) => e.currentTarget.style.transform = "scale(1)"} >
                      <i className="bi bi-x-circle-fill text-secondary" style={{ fontSize: '0.9rem', opacity: '0.7' }}></i>
                    </button>
                  )}
                </div>

                <div className="position-relative" style={{ maxWidth: "160px" }}>
                  <i className="bi bi-funnel position-absolute start-0 top-50 translate-middle-y ms-3 text-muted" 
                    style={{ zIndex: 5, pointerEvents: 'none', fontSize: '0.85rem' }}>
                  </i>
                  
                  <select 
                    className="form-select shadow-sm border ps-5" 
                     style={{  fontSize: '13px' }}
                    value={selectedSY} 
                    onChange={(e) => setSelectedSY(e.target.value)} >
                    <option value="">Year</option>
                    {uniqueSY.map(year => (
                      <optgroup key={year} label="">
                        <option value={year}>{year}</option>
                      </optgroup>
                    ))}
                  </select>
                </div>
              </div>

              <div className="d-flex gap-2">
                <button 
                  className="btn btn-custom border-secondary-subtle btn-sm d-flex align-items-center px-3 shadow-sm"
                  onClick={() => window.location.reload()} 
                  title="Refresh List" >
                  <i className="bi bi-arrow-clockwise"></i>
                </button>

                <button 
                  className="btn btn-custom border-secondary btn-sm d-flex align-items-center gap-1 py-1 px-4 shadow-sm"
                  onClick={() => router.push('/Form137/list/Upload')}>
                  <i className="bi bi-cloud-arrow-up"></i>
                  <span style={{ fontSize: '0.75rem' }}>Import</span>
                </button>
                
                <button 
                  className="btn btn-custom border-secondary btn-sm d-flex align-items-center gap-1 py-1 px-4 shadow-sm"
                  onClick={() => router.push('/Form137/list/Create')}>
                  <i className="bi bi-person-plus"></i>
                  <span style={{ fontSize: '0.75rem' }}>Insert New Record</span>
                </button>
              </div>
            </div>

            <div className="card border shadow-sm rounded overflow-hidden">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="bg-light-subtle">
                    <tr>
                      <th className="ps-4 py-3 text-dark small text-uppercase fw-bold" 
                          style={{ cursor: 'pointer' }}
                          onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}>
                        <div className="d-flex align-items-center gap-2">
                          Student Name
                          <i className={`bi bi-sort-alpha-${sortOrder === 'asc' ? 'down' : 'up-alt'}`}></i>
                        </div>
                      </th>
                      <th className="py-3 text-dark small text-uppercase fw-bold text-center">S.Y.</th>
                      <th className="py-3 text-dark small text-uppercase fw-bold">Status</th>
                      <th className="text-center py-3 pe-4 text-dark small text-uppercase fw-bold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr><td colSpan="5" className="text-center py-5"><div className="spinner-grow text-primary"></div></td></tr>
                    ) : currentRecords.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="text-center py-5 text-muted">
                            <i className="bi bi-inbox fs-1"></i>
                            <p>No records found.</p>
                          </td>
                        </tr>
                    ) : (
                      currentRecords.map((student) => (
                        <tr key={student.id}>
                         <td className="ps-4" style={{ cursor: 'pointer' }} onClick={() => handleEditClick(student)}>
                            <div className="d-flex align-items-center">
                              <div className="bg-purple text-white d-flex align-items-center justify-content-center rounded-circle me-3"
                                  style={{ width: '33px', height: '33px' }}>
                                {student.full_name?.[0]}
                              </div>
                              <div className="text-dark text-capitalize fw-semibold text-decoration-none hover-primary">
                                {student.full_name?.toUpperCase()}
                              </div>
                            </div>
                          </td>
                          <td className="text-center">{student.sy_graduated || "—"}</td>
                          {/* <td>
                            <span className={`badge rounded-pill ${student.status === "Released" ? "bg-success-subtle text-success" : "bg-secondary text-white"}`}
                                  style={{ cursor: "pointer" }}
                                  onClick={() => handleStatusChange(student)}>
                              <i className="bi bi-pencil-square me-1"></i> {student.status}
                            </span>
                          </td> */}
                        <td>
                          <span 
                            className={`badge rounded-pill ${student.status === "Released" ?
                             "bg-success text-white" : "bg-dark text-white"}`}  >
                            {student.status}
                          </span>
                        </td>
                          {/* <td className="text-end pe-4">
                            <div className="d-flex justify-content-end gap-2">
                              <button className="btn btn-outline-success btn-sm" onClick={() => handleView(student.form_137_url)}><i className="bi bi-eye"></i> View</button>
                              <button className="btn btn-outline-primary btn-sm" onClick={() => handlePrint(student)}><i className="bi bi-printer"></i> Print</button>
                              <button className="btn btn-outline-danger btn-sm" onClick={() => handleArchive(student.id)}><i className="bi bi-archive"></i> Archive</button>
                            </div>
                          </td> */}
                          <td className="text-end pe-4">
                            <div className="d-flex justify-content-end gap-2">
                              {student.form_137_url ? (
                                <>
                                  <button 
                                    className="btn btn-success px-3 btn-sm"
                                    style={{ fontSize: '0.75rem' }}
                                    onClick={() => handleStatusChange(student)}>
                                    <i className="bi bi-check-circle"></i> Release
                                  </button>
                                  <button 
                                    className="btn bg-purple px-4 btn-sm" 
                                    style={{ fontSize: '0.75rem' }}
                                    onClick={() => handleView(student.form_137_url)} >
                                    <i className="bi bi-eye"></i> View
                                  </button>
                                  <button
                                    className="btn bg-released px-4 btn-sm"
                                    style={{ fontSize: '0.75rem' }}
                                    onClick={() => handlePrint(student)} >
                                    <i className="bi bi-printer"></i> Print
                                  </button>
                                  {/* <button 
                                    className="btn btn-outline-danger btn-sm" 
                                    onClick={() => handleArchive(student.id)}>
                                      <i className="bi bi-archive"></i> Archive
                                  </button> */}

                                </>
                              ) : (
                                <button 
                                  className="btn btn-custom border-secondary shadow-sm btn-sm d-flex align-items-center gap-1"
                                  style={{ fontSize: '0.75rem' }}
                                  onClick={() => router.push(`/Form137/list/Update?id=${student.id}`)} >
                                  <i className="bi bi-cloud-arrow-up"></i>
                                  <span>Upload File</span>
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
                <div className="card-footer bg-white border-top-0 py-3 px-4 d-flex justify-content-between align-items-center">
                  <small className="text-muted">Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong></small>
                  <nav>
                    <ul className="pagination pagination-sm mb-0 gap-1">
                      <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                        <button className="page-link border-0 bg-light text-dark" onClick={() => setCurrentPage(p => Math.max(1, p - 1))}>Prev</button>
                      </li>
                        {(() => {
                          const maxVisible = 4;
                          let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
                          let end = start + maxVisible - 1;

                          if (end > totalPages) {
                            end = totalPages;
                            start = Math.max(1, end - maxVisible + 1);
                          }
                          const pages = [];
                          for (let i = start; i <= end; i++) {
                            pages.push(i);
                          }
                          return pages.map(pageNumber => (
                            <li key={pageNumber} className={`page-item ${currentPage === pageNumber ? 'active' : ''}`}>
                              <button 
                                className={`page-link border-0 ${currentPage === pageNumber ? 'bg-primary text-white' : 'bg-light text-dark'}`} 
                                onClick={() => setCurrentPage(pageNumber)}
                              >
                                {pageNumber}
                              </button>
                            </li>
                          ));
                        })()}

                      <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                        <button className="page-link border-0 bg-light text-dark" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}>Next</button>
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