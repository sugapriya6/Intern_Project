import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../lib/api'
import useAuth from '../hooks/useAuth'

export default function Admin() {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ name: '', description: '', category: '', price: '', stock: '', imageUrl: '' })
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editForm, setEditForm] = useState({ name: '', description: '', category: '', price: '', stock: '', imageUrl: '' })

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/products')
      setItems(data)
    } catch (e) {
      setError('Failed to load products')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchProducts() }, [])

  const onChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  const onEditChange = (e) => setEditForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const createProduct = async (e) => {
    e.preventDefault()
    setError(''); setMsg('')
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category.trim() || null,
        price: Number(form.price),
        stock: Number(form.stock),
        imageUrl: form.imageUrl.trim() || null,
      }
      await api.post('/products', payload)
      setMsg('Product created')
      setForm({ name: '', description: '', category: '', price: '', stock: '', imageUrl: '' })
      await fetchProducts()
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to create product')
    }
  }

  const deleteProduct = async (id) => {
    if (!confirm('Delete this product?')) return
    setError(''); setMsg('')
    try {
      await api.delete(`/products/${id}`)
      setMsg('Product deleted')
      await fetchProducts()
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to delete product')
    }
  }

  const beginEdit = (p) => {
    setEditingId(p.id)
    setEditForm({
      name: p.name || '',
      description: p.description || '',
      category: p.category || '',
      price: String(p.price ?? ''),
      stock: String(p.stock ?? ''),
      imageUrl: p.image_url || ''
    })
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditForm({ name: '', description: '', category: '', price: '', stock: '', imageUrl: '' })
  }

  const saveEdit = async (id) => {
    setError(''); setMsg('')
    try {
      const payload = {}
      if (editForm.name !== '') payload.name = editForm.name.trim()
      if (editForm.description !== '') payload.description = editForm.description.trim()
      if (editForm.category !== '') payload.category = editForm.category.trim()
      if (editForm.imageUrl !== '') payload.imageUrl = editForm.imageUrl.trim()
      if (editForm.price !== '') payload.price = Number(editForm.price)
      if (editForm.stock !== '') payload.stock = Number(editForm.stock)
      await api.put(`/products/${id}`, payload)
      setMsg('Product updated')
      setEditingId(null)
      await fetchProducts()
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to update product')
    }
  }

  if (!user) return (
    <div className="container">
      <div className="alert alert-warning mt-3">Please <Link to="/login">login</Link> to access admin.</div>
    </div>
  )

  if (user.role !== 'admin') return (
    <div className="container">
      <div className="alert alert-danger mt-3">Access denied. Admins only.</div>
    </div>
  )

  return (
    <div className="container">
      <h3 className="mb-3">Admin - Manage Products</h3>

      {error && <div className="alert alert-danger">{error}</div>}
      {msg && <div className="alert alert-success">{msg}</div>}

      <div className="card mb-4">
        <div className="card-body">
          <h5 className="card-title">Add Product</h5>
          <form className="row g-3" onSubmit={createProduct}>
            <div className="col-md-4">
              <input required name="name" className="form-control" placeholder="Name" value={form.name} onChange={onChange} />
            </div>
            <div className="col-md-4">
              <input name="category" className="form-control" placeholder="Category" value={form.category} onChange={onChange} />
            </div>
            <div className="col-md-4">
              <input name="imageUrl" className="form-control" placeholder="Image URL (https://...)" value={form.imageUrl} onChange={onChange} />
            </div>
            <div className="col-12">
              <input name="description" className="form-control" placeholder="Description" value={form.description} onChange={onChange} />
            </div>
            <div className="col-md-3">
              <input required type="number" min="0.01" step="0.01" name="price" className="form-control" placeholder="Price" value={form.price} onChange={onChange} />
            </div>
            <div className="col-md-3">
              <input required type="number" min="0" step="1" name="stock" className="form-control" placeholder="Stock" value={form.stock} onChange={onChange} />
            </div>
            <div className="col-md-3">
              <button type="submit" className="btn btn-primary w-100">Create</button>
            </div>
          </form>
        </div>
      </div>

      <h5 className="mb-2">Products</h5>
      {loading ? <div>Loading...</div> : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead><tr><th>ID</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Image</th><th></th></tr></thead>
            <tbody>
              {items.map(p => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td>
                    {editingId === p.id ? (
                      <input className="form-control form-control-sm" name="name" value={editForm.name} onChange={onEditChange} />
                    ) : p.name}
                  </td>
                  <td>
                    {editingId === p.id ? (
                      <input className="form-control form-control-sm" name="category" value={editForm.category} onChange={onEditChange} />
                    ) : (p.category || '-')}
                  </td>
                  <td>
                    {editingId === p.id ? (
                      <input className="form-control form-control-sm" type="number" step="0.01" min="0" name="price" value={editForm.price} onChange={onEditChange} />
                    ) : (`$${Number(p.price).toFixed(2)}`)}
                  </td>
                  <td>
                    {editingId === p.id ? (
                      <input className="form-control form-control-sm" type="number" step="1" min="0" name="stock" value={editForm.stock} onChange={onEditChange} />
                    ) : p.stock}
                  </td>
                  <td>
                    {editingId === p.id ? (
                      <input className="form-control form-control-sm" name="imageUrl" value={editForm.imageUrl} onChange={onEditChange} />
                    ) : (p.image_url ? <a href={p.image_url} target="_blank" rel="noreferrer">Image</a> : '-')}
                  </td>
                  <td className="text-nowrap">
                    {editingId === p.id ? (
                      <>
                        <button className="btn btn-sm btn-success me-2" onClick={()=>saveEdit(p.id)}>Save</button>
                        <button className="btn btn-sm btn-secondary" onClick={cancelEdit}>Cancel</button>
                      </>
                    ) : (
                      <>
                        <button className="btn btn-sm btn-outline-primary me-2" onClick={()=>beginEdit(p)}>Edit</button>
                        <button className="btn btn-sm btn-outline-danger" onClick={()=>deleteProduct(p.id)}>Delete</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
