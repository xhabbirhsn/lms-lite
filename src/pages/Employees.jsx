import { useState, useEffect, useMemo } from 'react';
import { UserPlus, Search, Trash2, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../components/Button';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import FormField from '../components/FormField';
import Loader from '../components/Loader';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import { employeeApi } from '../services/api';
import styles from './Employees.module.css';

const DEPARTMENTS = ['Engineering', 'Marketing', 'Sales', 'HR', 'Finance', 'Operations', 'Design', 'Product'];

const initialForm = { employeeId: '', fullName: '', email: '', department: '' };

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchEmployees = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await employeeApi.getAll();
      setEmployees(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const filtered = useMemo(() => {
    if (!search.trim()) return employees;
    const q = search.toLowerCase();
    return employees.filter(
      (e) =>
        e.fullName.toLowerCase().includes(q) ||
        e.employeeId.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.department.toLowerCase().includes(q)
    );
  }, [employees, search]);

  const validateForm = () => {
    const errors = {};
    if (!form.employeeId.trim()) errors.employeeId = 'Employee ID is required';
    else if (employees.some((e) => e.employeeId === form.employeeId.trim()))
      errors.employeeId = 'This Employee ID already exists';

    if (!form.fullName.trim()) errors.fullName = 'Full name is required';
    if (!form.email.trim()) errors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      errors.email = 'Enter a valid email address';

    if (!form.department) errors.department = 'Department is required';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAdd = async () => {
    if (!validateForm()) return;
    setSubmitting(true);
    try {
      const newEmp = await employeeApi.create({
        employeeId: form.employeeId.trim(),
        fullName: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        department: form.department,
      });
      setEmployees((prev) => [...prev, newEmp]);
      setShowAddModal(false);
      setForm(initialForm);
      setFormErrors({});
      toast.success(`${newEmp.fullName} has been added successfully`);
    } catch (err) {
      toast.error(err.message || 'Failed to add employee');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await employeeApi.delete(deleteTarget.employeeId);
      setEmployees((prev) => prev.filter((e) => e.employeeId !== deleteTarget.employeeId));
      toast.success(`${deleteTarget.fullName} has been removed`);
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.message || 'Failed to delete employee');
    } finally {
      setDeleting(false);
    }
  };

  const handleInputChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const getInitials = (name) =>
    name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

  const getAvatarVariant = (id) => `v${id.charCodeAt(0) % 6}`;

  if (loading) return <Loader message="Loading employees..." />;
  if (error) return <ErrorState message={error} onRetry={fetchEmployees} />;

  return (
    <div className={styles.page}>
      <div className={styles.toolbar}>
        <div className={styles.searchBox}>
          <Search size={16} className={styles.searchIcon} />
          <input
            className={styles.searchInput}
            placeholder="Search by name, ID, email, or department..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button onClick={() => setShowAddModal(true)}>
          <UserPlus size={16} />
          Add Employee
        </Button>
      </div>

      {employees.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No employees yet"
          message="Get started by adding your first employee to the system."
          action={
            <Button onClick={() => setShowAddModal(true)}>
              <UserPlus size={16} />
              Add Employee
            </Button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No results found"
          message={`No employees matching "${search}". Try a different search term.`}
        />
      ) : (
        <div className={styles.tableCard}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Email</th>
                <th>Department</th>
                <th style={{ width: 60 }}></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((emp) => (
                <tr key={emp.employeeId}>
                  <td>
                    <div className={styles.empInfo}>
                      <div className={`${styles.avatar} ${styles[getAvatarVariant(emp.employeeId)]}`}>
                        {getInitials(emp.fullName)}
                      </div>
                      <div>
                        <div className={styles.empName}>{emp.fullName}</div>
                        <div className={styles.empId}>{emp.employeeId}</div>
                      </div>
                    </div>
                  </td>
                  <td>{emp.email}</td>
                  <td>
                    <span className={styles.deptBadge}>{emp.department}</span>
                  </td>
                  <td>
                    <button
                      className={styles.deleteBtn}
                      onClick={() => setDeleteTarget(emp)}
                      title="Delete employee"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className={styles.count}>
            Showing {filtered.length} of {employees.length} employee{employees.length !== 1 ? 's' : ''}
          </div>
        </div>
      )}

      {/* Add Employee Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setForm(initialForm);
          setFormErrors({});
        }}
        title="Add New Employee"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setShowAddModal(false);
                setForm(initialForm);
                setFormErrors({});
              }}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button onClick={handleAdd} disabled={submitting}>
              {submitting ? 'Adding...' : 'Add Employee'}
            </Button>
          </>
        }
      >
        <FormField
          label="Employee ID"
          required
          placeholder="e.g., HRM1"
          value={form.employeeId}
          onChange={handleInputChange('employeeId')}
          error={formErrors.employeeId}
        />
        <FormField
          label="Full Name"
          required
          placeholder="e.g., Shabbir"
          value={form.fullName}
          onChange={handleInputChange('fullName')}
          error={formErrors.fullName}
        />
        <FormField
          label="Email Address"
          required
          type="email"
          placeholder="e.g., shabbir@celebaltech.com"
          value={form.email}
          onChange={handleInputChange('email')}
          error={formErrors.email}
        />
        <FormField
          label="Department"
          required
          type="select"
          value={form.department}
          onChange={handleInputChange('department')}
          error={formErrors.department}
        >
          <select
            className={`${styles.selectField}`}
            value={form.department}
            onChange={handleInputChange('department')}
            style={{
              width: '100%',
              padding: '9px 12px',
              border: `1px solid ${formErrors.department ? 'var(--color-danger)' : 'var(--color-gray-300)'}`,
              borderRadius: 'var(--radius-sm)',
              fontSize: '14px',
              color: form.department ? 'var(--color-gray-800)' : 'var(--color-gray-400)',
              background: 'var(--color-white)',
              outline: 'none',
            }}
          >
            <option value="">Select a department</option>
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </FormField>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Employee"
        message={`Are you sure you want to delete ${deleteTarget?.fullName}? This action cannot be undone and will remove all associated records.`}
        loading={deleting}
      />
    </div>
  );
}
