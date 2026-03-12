import { useState, useEffect, useMemo } from 'react';
import { CalendarPlus, CalendarCheck, Filter } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import Button from '../components/Button';
import Modal from '../components/Modal';
import Loader from '../components/Loader';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import StatusBadge from '../components/StatusBadge';
import { employeeApi, attendanceApi } from '../services/api';
import styles from './Attendance.module.css';

export default function Attendance() {
  const [employees, setEmployees] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showMarkModal, setShowMarkModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('records');

  // Filters
  const [filterEmployee, setFilterEmployee] = useState('');
  const [filterDate, setFilterDate] = useState('');

  // Mark form
  const [markForm, setMarkForm] = useState({
    employeeId: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    status: 'Present',
  });

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [empData, attData] = await Promise.all([
        employeeApi.getAll(),
        attendanceApi.getAll(),
      ]);
      setEmployees(empData);
      setRecords(attData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const employeeMap = useMemo(() => {
    const map = {};
    employees.forEach((e) => {
      map[e.employeeId] = e;
    });
    return map;
  }, [employees]);

  const filtered = useMemo(() => {
    return records.filter((r) => {
      if (filterEmployee && r.employeeId !== filterEmployee) return false;
      if (filterDate && r.date !== filterDate) return false;
      return true;
    });
  }, [records, filterEmployee, filterDate]);

  // Compute present days per employee
  const presentSummary = useMemo(() => {
    const counts = {};
    records.forEach((r) => {
      if (r.status === 'Present') {
        counts[r.employeeId] = (counts[r.employeeId] || 0) + 1;
      }
    });
    return employees
      .map((e) => ({
        ...e,
        presentDays: counts[e.employeeId] || 0,
      }))
      .sort((a, b) => b.presentDays - a.presentDays);
  }, [employees, records]);

  const handleMark = async () => {
    if (!markForm.employeeId) {
      toast.error('Please select an employee');
      return;
    }
    if (!markForm.date) {
      toast.error('Please select a date');
      return;
    }

    setSubmitting(true);
    try {
      const newRecord = await attendanceApi.mark({
        employeeId: markForm.employeeId,
        date: markForm.date,
        status: markForm.status,
      });
      setRecords((prev) => [...prev, newRecord]);
      setShowMarkModal(false);
      setMarkForm({
        employeeId: '',
        date: format(new Date(), 'yyyy-MM-dd'),
        status: 'Present',
      });
      const empName = employeeMap[markForm.employeeId]?.fullName || markForm.employeeId;
      toast.success(`Attendance marked for ${empName}`);
    } catch (err) {
      toast.error(err.message || 'Failed to mark attendance');
    } finally {
      setSubmitting(false);
    }
  };

  const clearFilters = () => {
    setFilterEmployee('');
    setFilterDate('');
  };

  if (loading) return <Loader message="Loading attendance data..." />;
  if (error) return <ErrorState message={error} onRetry={fetchData} />;

  const hasFilters = filterEmployee || filterDate;

  return (
    <div className={styles.page}>
      <div className={styles.tabBar}>
        <button
          className={`${styles.tab} ${activeTab === 'records' ? styles.active : ''}`}
          onClick={() => setActiveTab('records')}
        >
          Attendance Records
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'summary' ? styles.active : ''}`}
          onClick={() => setActiveTab('summary')}
        >
          Employee Summary
        </button>
      </div>

      {activeTab === 'records' && (
        <>
          <div className={styles.toolbar}>
            <div className={styles.filters}>
              <select
                className={styles.filterSelect}
                value={filterEmployee}
                onChange={(e) => setFilterEmployee(e.target.value)}
              >
                <option value="">All Employees</option>
                {employees.map((emp) => (
                  <option key={emp.employeeId} value={emp.employeeId}>
                    {emp.fullName} ({emp.employeeId})
                  </option>
                ))}
              </select>
              <input
                type="date"
                className={styles.filterInput}
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
              />
              {hasFilters && (
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  Clear filters
                </Button>
              )}
            </div>
            <Button onClick={() => setShowMarkModal(true)} disabled={employees.length === 0}>
              <CalendarPlus size={16} />
              Mark Attendance
            </Button>
          </div>

          {employees.length === 0 ? (
            <EmptyState
              icon={CalendarCheck}
              title="No employees found"
              message="Add employees first before marking attendance."
            />
          ) : records.length === 0 ? (
            <EmptyState
              icon={CalendarCheck}
              title="No attendance records"
              message="Start tracking attendance by marking your first record."
              action={
                <Button onClick={() => setShowMarkModal(true)}>
                  <CalendarPlus size={16} />
                  Mark Attendance
                </Button>
              }
            />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={Filter}
              title="No matching records"
              message="Try adjusting your filters to find attendance records."
              action={
                <Button variant="secondary" onClick={clearFilters}>
                  Clear Filters
                </Button>
              }
            />
          ) : (
            <div className={styles.tableCard}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {[...filtered].reverse().map((record, idx) => {
                    const emp = employeeMap[record.employeeId];
                    return (
                      <tr key={idx}>
                        <td>
                          <div className={styles.empName}>
                            {emp?.fullName || record.employeeName || record.employeeId}
                          </div>
                          <div className={styles.empId}>{record.employeeId}</div>
                        </td>
                        <td>{record.date}</td>
                        <td>
                          <StatusBadge status={record.status} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div className={styles.count}>
                Showing {filtered.length} record{filtered.length !== 1 ? 's' : ''}
                {hasFilters && ` (filtered from ${records.length} total)`}
              </div>
            </div>
          )}
        </>
      )}

      {activeTab === 'summary' && (
        <>
          {presentSummary.length === 0 ? (
            <EmptyState
              icon={CalendarCheck}
              title="No summary available"
              message="Add employees and mark attendance to see the summary."
            />
          ) : (
            <div className={styles.summaryGrid}>
              {presentSummary.map((emp) => (
                <div key={emp.employeeId} className={styles.summaryCard}>
                  <div>
                    <div className={styles.name}>{emp.fullName}</div>
                    <div className={styles.dept}>{emp.department}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className={styles.days}>{emp.presentDays}</div>
                    <div className={styles.daysLabel}>days present</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Mark Attendance Modal */}
      <Modal
        isOpen={showMarkModal}
        onClose={() => setShowMarkModal(false)}
        title="Mark Attendance"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowMarkModal(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button onClick={handleMark} disabled={submitting}>
              {submitting ? 'Marking...' : 'Mark Attendance'}
            </Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 500,
                color: 'var(--color-gray-700)',
                marginBottom: '6px',
              }}
            >
              Employee <span style={{ color: 'var(--color-danger)' }}>*</span>
            </label>
            <select
              value={markForm.employeeId}
              onChange={(e) =>
                setMarkForm((prev) => ({ ...prev, employeeId: e.target.value }))
              }
              style={{
                width: '100%',
                padding: '9px 12px',
                border: '1px solid var(--color-gray-300)',
                borderRadius: 'var(--radius-sm)',
                fontSize: '14px',
                color: markForm.employeeId ? 'var(--color-gray-800)' : 'var(--color-gray-400)',
                background: 'var(--color-white)',
                outline: 'none',
              }}
            >
              <option value="">Select an employee</option>
              {employees.map((emp) => (
                <option key={emp.employeeId} value={emp.employeeId}>
                  {emp.fullName} ({emp.employeeId})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 500,
                color: 'var(--color-gray-700)',
                marginBottom: '6px',
              }}
            >
              Date <span style={{ color: 'var(--color-danger)' }}>*</span>
            </label>
            <input
              type="date"
              value={markForm.date}
              onChange={(e) =>
                setMarkForm((prev) => ({ ...prev, date: e.target.value }))
              }
              style={{
                width: '100%',
                padding: '9px 12px',
                border: '1px solid var(--color-gray-300)',
                borderRadius: 'var(--radius-sm)',
                fontSize: '14px',
                color: 'var(--color-gray-800)',
                background: 'var(--color-white)',
                outline: 'none',
              }}
            />
          </div>

          <div>
            <label
              style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 500,
                color: 'var(--color-gray-700)',
                marginBottom: '6px',
              }}
            >
              Status <span style={{ color: 'var(--color-danger)' }}>*</span>
            </label>
            <div style={{ display: 'flex', gap: '12px' }}>
              {['Present', 'Absent'].map((status) => (
                <label
                  key={status}
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    padding: '10px 16px',
                    border: `2px solid ${
                      markForm.status === status
                        ? status === 'Present'
                          ? 'var(--color-success)'
                          : 'var(--color-danger)'
                        : 'var(--color-gray-200)'
                    }`,
                    borderRadius: 'var(--radius-md)',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: 500,
                    color:
                      markForm.status === status
                        ? status === 'Present'
                          ? 'var(--color-success)'
                          : 'var(--color-danger)'
                        : 'var(--color-gray-500)',
                    background:
                      markForm.status === status
                        ? status === 'Present'
                          ? 'var(--color-success-50)'
                          : 'var(--color-danger-50)'
                        : 'transparent',
                    transition: 'all 150ms ease',
                  }}
                >
                  <input
                    type="radio"
                    name="status"
                    value={status}
                    checked={markForm.status === status}
                    onChange={(e) =>
                      setMarkForm((prev) => ({ ...prev, status: e.target.value }))
                    }
                    style={{ display: 'none' }}
                  />
                  {status}
                </label>
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
