'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const up = (v) => String(v ?? '').toUpperCase();

export default function ResultView() {
  const router = useRouter();
  const [r, setR] = useState(null);

  useEffect(() => {
    let data = null;
    try { data = JSON.parse(sessionStorage.getItem('result') || 'null'); } catch {}
    if (!data) router.replace('/');
    else setR(data);
  }, [router]);

  if (!r) return <div style={{ minHeight: 400 }} />;

  return (
    <div className="result-wrap">
      <div className="result-card">
        <div className="result-card-header">Result Details</div>
        <div className="result-card-body">
          <div className="row g-4">
            <div className="col-md-6 result-col">
              <div className="result-section-title">Candidate Information</div>
              <table className="info-table">
                <tbody>
                  <tr><th>Roll No:</th><td>{r.rollNo}</td></tr>
                  <tr><th>Name:</th><td>{up(r.name)}</td></tr>
                  <tr><th>Category:</th><td>{up(r.category)}</td></tr>
                  <tr><th>Gender:</th><td>{up(r.gender)}</td></tr>
                </tbody>
              </table>
            </div>
            <div className="col-md-6 result-col">
              <div className="result-section-title">Vacancy Particulars</div>
              <table className="info-table vacancy">
                <tbody>
                  <tr><th>Region:</th><td>{up(r.region)}</td></tr>
                  <tr><th>Medium:</th><td>{up(r.medium)}</td></tr>
                  <tr><th>Vacancy Category:</th><td>{up(r.vacancyCategory)}</td></tr>
                  <tr><th>Vacancy Gender:</th><td>{up(r.vacancyGender)}</td></tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="result-section-title marks-title">Marks Details</div>
          <div className="marks-scroll">
            <table className="marks-table">
              <thead>
                <tr>
                  <th style={{ width: '13.8%' }}>OMR Marks</th>
                  <th style={{ width: '19.7%' }}>Experience Score</th>
                  <th style={{ width: '14.3%' }}>Total Marks</th>
                  <th>Cut-Off Marks (In the above Vacancy Particulars)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{r.omrMarks}</td>
                  <td>{r.experienceScore}</td>
                  <td className="bold">{r.totalMarks}</td>
                  <td className="bold">{r.cutOffMarks}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {r.status && (
            <div className="status-bar">
              <span className="status-badge">Status : {up(r.status)}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
