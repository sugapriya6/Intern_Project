import { useEffect, useState } from 'react'
import api from '../lib/api'

export default function Products({ onAddToCart }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [category, setCategory] = useState('')

  const fetchProducts = async (params={}) => {
    setLoading(true)
    const { data } = await api.get('/products', { params })
    setItems(data); setLoading(false)
  }
  useEffect(() => { fetchProducts() }, [])

  const search = (e) => { e.preventDefault(); fetchProducts({ q, category }) }

  return (
    <div className="container">
      <h3 className="mb-3">Products</h3>
      <form className="row g-2 mb-3" onSubmit={search}>
        <div className="col-md-6"><input className="form-control" placeholder="Search" value={q} onChange={e=>setQ(e.target.value)} /></div>
        <div className="col-md-3"><input className="form-control" placeholder="Category" value={category} onChange={e=>setCategory(e.target.value)} /></div>
        <div className="col-md-3"><button className="btn btn-primary w-100" type="submit">Search</button></div>
      </form>
      {loading ? <div>Loading...</div> : (
        <div className="row">
          {items.map(p => (
            <div key={p.id} className="col-md-4 mb-3">
              <div className="card h-100">
                {p.image_url
                  ? <img src={p.image_url} className="card-img-top" alt={p.name} style={{objectFit:'contain', width:'100%', height:'auto', maxHeight: 300}} />
                  : <div className="card-img-top bg-light d-flex align-items-center justify-content-center text-muted" style={{height:300}}>No image</div>
                }
                <div className="card-body d-flex flex-column">
                  <h5 className="card-title">{p.name}</h5>
                  <p className="card-text text-muted flex-grow-1">{p.description || 'No description'}</p>
                  <div className="d-flex justify-content-between align-items-center">
                    <div className="fw-bold">${Number(p.price).toFixed(2)}</div>
                    <button className="btn btn-sm btn-success" onClick={()=>onAddToCart(p.id, 1)}>Add</button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
