import { useState, useEffect, useCallback } from 'react'
import PostForm from './components/PostForm.jsx'
import PostCard from './components/PostCard.jsx'
import { getPosts } from './api.js'
import './App.css'

export default function App() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchPosts = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await getPosts()
      setPosts(res.data)
    } catch {
      setError('Nem sikerült betölteni a posztokat.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPosts()
  }, [fetchPosts])

  const apiUrl = import.meta.env.VITE_API_URL || window.location.origin

  return (
    <div>
      <h1>📝 Comment-Post App</h1>
      <p className="api-link">
        <a href={`${apiUrl}/api-docs`} target="_blank" rel="noreferrer">
          📖 Swagger API Dokumentáció
        </a>
      </p>

      <PostForm onCreated={fetchPosts} />

      {loading && <p className="status">Betöltés...</p>}
      {error && <p className="status error">{error}</p>}
      {!loading && !error && posts.length === 0 && (
        <p className="status">Még nincs poszt. Hozz létre egyet!</p>
      )}

      <div className="posts-list">
        {posts.map(post => (
          <PostCard key={post.id} post={post} onDeleted={fetchPosts} />
        ))}
      </div>
    </div>
  )
}
