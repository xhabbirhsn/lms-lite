import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, CalendarCheck, UserX, Building2 } from 'lucide-react';
import { format } from 'date-fns';
import StatsCard from '../components/StatsCard';
import Loader from '../components/Loader';
import ErrorState from '../components/ErrorState';
import StatusBadge from '../components/StatusBadge';
import { employeeApi, attendanceApi } from '../services/api';
import styles from './Dashboard.module.css';

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({ employees: [], attendance: [], departments: new Set() });
  const navigate = useNavigate();

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [employees, attendance] = await Promise.all([
        employeeApi.getAll(),
        attendanceApi.getAll(),
      ]);
      const departments = new Set(employees.map((e) => e.department));
      setStats({ employees, attendance, departments });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) return <Loader message="Loading dashboard data..." />;
  if (error) return <ErrorState message={error} onRetry={fetchData} />;

  const today = format(new Date(), 'yyyy-MM-dd');
  const todayAttendance = stats.attendance.filter((a) => a.date === today);
  const presentToday = todayAttendance.filter((a) => a.status === 'Present').length;
  const absentToday = todayAttendance.filter((a) => a.status === 'Absent').length;

  const recentEmployees = [...stats.employees].reverse().slice(0, 5);
  const recentAttendance = [...stats.attendance].reverse().slice(0, 8);

  return (
    <div className={styles.page}>
      <div className={styles.statsGrid}>
        <StatsCard
          icon={Users}
          label="Total Employees"
          value={stats.employees.length}
          subtitle="Active workforce"
          variant="primary"
        />
        <StatsCard
          icon={CalendarCheck}
          label="Present Today"
          value={presentToday}
          subtitle={`Out of ${stats.employees.length} employees`}
          variant="success"
        />
        <StatsCard
          icon={UserX}
          label="Absent Today"
          value={absentToday}
          subtitle={today}
          variant="danger"
        />
        <StatsCard
          icon={Building2}
          label="Departments"
          value={stats.departments.size}
          subtitle="Active departments"
          variant="warning"
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <div>
              <h3>Recent Employees</h3>
              <p>Latest additions to the team</p>
            </div>
            <button
              onClick={() => navigate('/employees')}
              style={{
                fontSize: '13px',
                color: 'var(--color-primary)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontWeight: 500,
              }}
            >
              View all
            </button>
          </div>
          {recentEmployees.length === 0 ? (
            <div className={styles.emptyDash}>No employees added yet</div>
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Department</th>
                </tr>
              </thead>
              <tbody>
                {recentEmployees.map((emp) => (
                  <tr key={emp.employeeId}>
                    <td>
                      <div>
                        <div style={{ fontWeight: 500, color: 'var(--color-gray-900)' }}>
                          {emp.fullName}
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--color-gray-500)' }}>
                          {emp.employeeId}
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={styles.deptBadge}>{emp.department}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <div>
              <h3>Recent Attendance</h3>
              <p>Latest attendance records</p>
            </div>
            <button
              onClick={() => navigate('/attendance')}
              style={{
                fontSize: '13px',
                color: 'var(--color-primary)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontWeight: 500,
              }}
            >
              View all
            </button>
          </div>
          {recentAttendance.length === 0 ? (
            <div className={styles.emptyDash}>No attendance records yet</div>
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentAttendance.map((record, idx) => (
                  <tr key={idx}>
                    <td style={{ fontWeight: 500, color: 'var(--color-gray-900)' }}>
                      {record.employeeName || record.employeeId}
                    </td>
                    <td>{record.date}</td>
                    <td>
                      <StatusBadge status={record.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
