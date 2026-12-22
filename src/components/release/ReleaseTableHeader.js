'use client';

export default function ReleaseTableHeader() {
  return (
    <thead>
      <tr>
        <th className="ps-4 py-3 fw-semibold text-uppercase">Student</th>
        <th className="py-3 fw-semibold text-uppercase text-nowrap">Stage</th>
        <th className="py-3 fw-semibold text-uppercase text-nowrap">
          Recipient School
        </th>
        <th className="py-3 fw-semibold text-uppercase text-nowrap">
          Released At
        </th>
        <th className="py-3 fw-semibold text-uppercase text-nowrap">Remarks</th>
        <th className="pe-4 py-3 fw-semibold text-uppercase text-nowrap">
          Released By
        </th>
      </tr>
    </thead>
  );
}
