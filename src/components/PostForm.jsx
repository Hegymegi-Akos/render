import { useState } from 'react'
import { createPost } from '../api.js'
import './PostForm.css'

export default function PostForm({ onCreated }) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [author, setAuthor] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!title.trim() || !content.trim()) return
    try {
      setLoading(true)
      setError(null)
      await createPost({ title: title.trim(), content: content.trim(), author: author.trim() || 'Névtelen' })
      setTitle('')
      setContent('')
      setAuthor('')
      onCreated()
    } catch {
      setError('Nem sikerült létrehozni a posztot.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="post-form" onSubmit={handleSubmit}>
      <h2>Új poszt létrehozása</h2>
      <input
        type="text"
        placeholder="Cím"
        value={title}
        onChange={e => setTitle(e.target.value)}
        required
      />
      <textarea
        placeholder="Tartalom..."
        value={content}
        onChange={e => setContent(e.target.value)}
        required
      />
      <input
        type="text"
        placeholder="Szerző (opcionális)"
        value={author}
        onChange={e => setAuthor(e.target.value)}
      />
      {error && <p className="form-error">{error}</p>}
      <button type="submit" disabled={loading} className="btn-primary">
        {loading ? 'Küldés...' : 'Poszt közzététele'}
      </button>
    </form>
  )
}
