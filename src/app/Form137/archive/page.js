'use client';

import { useEffect, useState } from 'react';
import { studentService } from '../../services/studentService';
import Sidebar from "../../../components/formSidebar";
import Header from "../../../components/header";
import Swal from 'sweetalert2';

export default function ArchivePage() {
  const [archivedStudents, setArchivedStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;

  useEffect(() => {
    loadArchives();
  }, []);

  const loadArchives = async () => {
    try {
      const data = await studentService.fetchArchivedStudents();
      setArchivedStudents(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filteredRecords = archivedStudents.filter(student =>
    student.full_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredRecords.length / recordsPerPage);
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const currentRecords = filteredRecords.slice(indexOfFirstRecord, indexOfLastRecord);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const handleRestore = async (id) => {
    const result = await Swal.fire({
      icon: 'question',
      title: 'Restore Record?',
      text: 'This student will be moved back to the active list.',
      background: '#ffffff',
      iconColor: '#3b82f6',
      showCancelButton: true,
      confirmButtonText: 'Yes, restore it!',
      cancelButtonText: 'Cancel',
      buttonsStyling: false,
      customClass: {
        popup: 'rounded-4 border-0 shadow-lg',
        title: 'fw-bold fs-5',
        htmlContainer: 'text-muted small',
        confirmButton: 'btn btn-primary rounded-pill px-4 py-2 shadow-sm me-2',
        cancelButton: 'btn btn-light rounded-pill px-4 py-2'
      }
    });

    if (result.isConfirmed) {
      try {
        await studentService.restoreStudent(id);
        setArchivedStudents(prev => prev.filter(s => s.id !== id));
        
        Swal.fire({
          icon: 'success',
          title: 'Restored!',
          text: 'Student record is now active again.',
          timer: 1500,
          showConfirmButton: false,
          background: '#ffffff',
          iconColor: '#6366f1',
          customClass: { popup: 'rounded-4 border-0 shadow-lg', title: 'fw-bold fs-5' }
        });
      } catch (error) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.message,
          background: '#ffffff',
          iconColor: '#ef4444',
          customClass: { popup: 'rounded-4' }
        });
      }
    }
  };

  return (
    <div className="d-flex min-vh-100 bg-light">
      <Sidebar />
      <div className="d-flex flex-column flex-grow-1">
        <Header />
        
        <main className="flex-grow-1 p-3 p-lg-4">
          <div className="container-fluid p-0">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h5 className="fw-bold text-custom mb-1">Archived Records</h5>
                <p className="text-muted small mb-0">Restore or manage previously archived student data.</p>
              </div>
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

            <div className="card border shadow-sm rounded overflow-hidden">
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead className="bg-white border-bottom">
                    <tr>
                      <th className="ps-4 py-3 text-secondary small text-uppercase fw-bold" style={{ width: '45%' }}>Student Name</th>
                      <th className="py-3 text-secondary small text-uppercase fw-bold text-center">Status</th>
                      <th className="text-end pe-4 py-3 text-secondary small text-uppercase fw-bold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="border-top-0">
                    {loading ? (
                      <tr>
                        <td colSpan="3" className="py-5">
                          <div className="d-flex flex-column align-items-center justify-content-center">
                            <div className="spinner-border text-primary mb-3" role="status" style={{ width: '2rem', height: '2rem' }}></div>
                            <span className="text-muted small">Loading archives...</span>
                          </div>
                        </td>
                      </tr>
                    ) : currentRecords.length === 0 ? (
                      <tr>
                        <td colSpan="3" className="text-center py-5">
                          <div className="py-5 text-muted">
                            <i className="bi bi-clock-history display-1 text-light-emphasis"></i>
                            <p className="mt-3 text-dark">No records found</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      currentRecords.map((student) => (
                        <tr key={student.id} className="border-bottom">
                          <td className="ps-4 py-3">
                            <div className="d-flex align-items-center">
                              <div className="flex-shrink-0">
                                <div className="avatar-box bg-light border rounded-3 d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}>
                                  <i className="bi bi-person-x text-danger fs-5"></i>
                                </div>
                              </div>
                              <div className="ms-3">
                                <div className="text-dark fw-bold text-uppercase" style={{ fontSize: '13px' }}>
                                  {student.full_name}
                                </div>
                                <div className="text-muted small">Batch: {student.sy_graduated}</div>
                              </div>
                            </div>
                          </td>
                          <td className="text-center">
                            <span className="badge rounded-pill bg-secondary-subtle text-secondary fw-medium px-3 py-2" style={{ fontSize: '0.75rem' }}>
                              Archived
                            </span>
                          </td>
                          <td className="text-end pe-4">
                            <button 
                              onClick={() => handleRestore(student.id)} style={{ fontSize: '12px'}}
                              className="btn btn-light btn-sm border rounded-pill px-3 text-primary shadow-sm" >
                              <i className="bi bi-arrow-counterclockwise me-1"></i>
                              Restore
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              {!loading && totalPages > 1 && (
                <div className="card-footer bg-white border-top py-3 px-4 d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
                  <small className="text-muted">Showing <strong>{indexOfFirstRecord + 1}</strong> to <strong>{Math.min(indexOfLastRecord, archivedStudents.length)}</strong> of <strong>{archivedStudents.length}</strong></small>
                  <nav>
                    <ul className="pagination pagination-sm mb-0 gap-1">
                      <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                        <button className="page-link border-0 bg-light rounded-pill text-dark px-3" onClick={() => setCurrentPage(p => Math.max(1, p - 1))}>Prev</button>
                      </li>
                      {[...Array(totalPages)].map((_, i) => (
                        <li key={i} className={`page-item ${currentPage === i + 1 ? 'active' : ''}`}>
                          <button className="page-link border-0 rounded-pill mx-1" onClick={() => setCurrentPage(i + 1)}>{i + 1}</button>
                        </li>
                      ))}
                      <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                        <button className="page-link border-0 bg-light rounded-pill text-dark px-3" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}>Next</button>
                      </li>
                    </ul>
                  </nav>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}