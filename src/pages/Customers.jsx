
import { useEffect, useState } from 'react'
import Card from '../components/Card'
import {
  getAllCustomers,
  searchCustomersByShopName,
  addCustomer,
  updateCustomer
} from '../services/customerService'
import './Customers.css'

const initialFormData = {
  shopName: '',
  customerName: '',
  mobileNumber: '',
  address: '',
  gstNumber: ''
}

function Customers() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')

  const [formData, setFormData] = useState(initialFormData)

  const fetchCustomers = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getAllCustomers()
      setCustomers(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message || 'Failed to fetch customers')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCustomers()
  }, [])

  const handleInputChange = (e) => {
    const { name, value } = e.target

    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const resetForm = () => {
    setFormData(initialFormData)
    setEditingId(null)
    setShowForm(false)
    setError('')
    setSuccess('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setSuccess('')

    const customerData = {
      shopName: formData.shopName.trim(),
      customerName: formData.customerName.trim(),
      mobileNumber: formData.mobileNumber.trim(),
      address: formData.address.trim(),
      gstNumber: formData.gstNumber.trim()
    }

    if (!customerData.shopName || !customerData.mobileNumber ||
        !customerData.address) {
      setError('Shop name, mobile number and address are required.')
      return
    }

    if (!/^[0-9]{10}$/.test(customerData.mobileNumber)) {
      setError('Please enter a valid 10-digit mobile number.')
      return
    }

    try {
      setSaving(true)

      if (editingId !== null) {
        await updateCustomer(editingId, customerData)
        setSuccess('Customer updated successfully!')
      } else {
        await addCustomer(customerData)
        setSuccess('Customer created successfully!')
      }

      setFormData(initialFormData)
      setEditingId(null)
      setShowForm(false)
      setSearchTerm('')

      await fetchCustomers()
    } catch (err) {
      setError(err.message || 'Unable to save customer.')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (customer) => {
    setEditingId(customer.id)
    setFormData({
      shopName: customer.shopName || '',
      customerName: customer.customerName || '',
      mobileNumber: customer.mobileNumber || '',
      address: customer.address || '',
      gstNumber: customer.gstNumber || ''
    })

    setError('')
    setSuccess('')
    setShowForm(true)

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSearch = async (e) => {
    const value = e.target.value
    setSearchTerm(value)
    setError('')

    if (!value.trim()) {
      fetchCustomers()
      return
    }

    try {
      const data = await searchCustomersByShopName(value.trim())
      setCustomers(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message || 'Customer search failed')
      setCustomers([])
    }
  }

  if (loading && customers.length === 0) {
    return <div className="loading">Loading customers...</div>
  }

  return (
    <div className="customers">

      <div className="customers-header">
        <div>
          <h2>Customer Management</h2>
          <p>Manage your customer details</p>
        </div>

        <button
          className="btn btn-primary"
          onClick={() => {
            if (showForm) {
              resetForm()
            } else {
              resetForm()
              setShowForm(true)
            }
          }}
        >
          {showForm ? 'Cancel' : '+ Add Customer'}
        </button>
      </div>

      {error && (
        <div className="customer-alert customer-error">
          {error}
        </div>
      )}

      {success && (
        <div className="customer-alert customer-success">
          {success}
        </div>
      )}

      {showForm && (
        <Card title={editingId !== null ? 'Edit Customer' : 'Add New Customer'}>
          <form onSubmit={handleSubmit} className="customer-form">

            <div className="customer-form-grid">

              <div className="form-group">
                <label>Shop Name *</label>
                <input
                  type="text"
                  name="shopName"
                  value={formData.shopName}
                  onChange={handleInputChange}
                  placeholder="Enter shop name"
                  required
                />
              </div>

              <div className="form-group">
                <label>Customer Name</label>
                <input
                  type="text"
                  name="customerName"
                  value={formData.customerName}
                  onChange={handleInputChange}
                  placeholder="Enter customer name"
                />
              </div>

              <div className="form-group">
                <label>Mobile Number *</label>
                <input
                  type="tel"
                  name="mobileNumber"
                  value={formData.mobileNumber}
                  onChange={handleInputChange}
                  placeholder="10-digit mobile number"
                  maxLength={10}
                  inputMode="numeric"
                  required
                />
              </div>

              <div className="form-group">
                <label>GST Number</label>
                <input
                  type="text"
                  name="gstNumber"
                  value={formData.gstNumber}
                  onChange={handleInputChange}
                  placeholder="Enter GST number"
                />
              </div>

              <div className="form-group customer-address">
                <label>Address *</label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="Enter complete address"
                  rows={3}
                  required
                />
              </div>

            </div>

            <div className="customer-form-actions">
              <button
                type="submit"
                className="btn btn-success"
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editingId !== null
                    ? 'Update Customer'
                    : 'Save Customer'}
              </button>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={resetForm}
                disabled={saving}
              >
                Cancel
              </button>
            </div>

          </form>
        </Card>
      )}

      <div className="customer-search-section">
        <input
          type="search"
          value={searchTerm}
          onChange={handleSearch}
          placeholder="Search customers by shop name..."
          className="customer-search-input"
        />

        <button
          className="btn btn-secondary"
          onClick={fetchCustomers}
        >
          Refresh
        </button>
      </div>

      <div className="customer-list-header">
        <h3>Customers ({customers.length})</h3>
      </div>

      {customers.length === 0 ? (
        <div className="customer-empty">
          {searchTerm
            ? 'No customers found for this shop name.'
            : 'No customers available. Add your first customer!'}
        </div>
      ) : (
        <div className="customer-grid">
          {customers.map(customer => (
            <Card
              key={customer.id}
              title={customer.shopName}
            >
              <div className="customer-details">

                <p>
                  <strong>Customer:</strong>{' '}
                  {customer.customerName || 'N/A'}
                </p>

                <p>
                  <strong>Mobile:</strong>{' '}
                  {customer.mobileNumber}
                </p>

                <p>
                  <strong>Address:</strong>{' '}
                  {customer.address}
                </p>

                <p>
                  <strong>GST:</strong>{' '}
                  {customer.gstNumber || 'N/A'}
                </p>

                <div className="customer-actions">
                  <button
                    className="btn btn-sm btn-primary"
                    onClick={() => handleEdit(customer)}
                  >
                    Edit
                  </button>
                </div>

              </div>
            </Card>
          ))}
        </div>
      )}

    </div>
  )
}

export default Customers
