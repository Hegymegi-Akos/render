import { useState, useEffect, useCallback } from 'react'
import { deletePost, getComments, createComment, deleteComment } from '../api.js'
import './PostCard.css'

export default function PostCard({ post, onDeleted }) {
  const [comments, setComments] = useState([])
  const [showComments, setShowComments] = useState(false)
  const [commentText, setCommentText] = useState('')
  const [commentAuthor, setCommentAuthor] = useState('')
  const [loadingComments, setLoadingComments] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const fetchComments = useCallback(async () => {
    try {
      setLoadingComments(true)
      const res = await getComments(post.id)
      setComments(res.data)
    } finally {
      setLoadingComments(false)
    }
  }, [post.id])

  useEffect(() => {
    if (showComments) fetchComments()
  }, [showComments, fetchComments])

  const handleDeletePost = async () => {
    if (!window.confirm('Biztosan törlöd ezt a posztot?')) return
    try {
      setDeleting(true)
      await deletePost(post.id)
      onDeleted()
    } finally {
      setDeleting(false)
    }
  }

  const handleAddComment = async (e) => {
    e.preventDefault()
    if (!commentText.trim()) return
    try {
      setSubmitting(true)
      await createComment(post.id, {
        content: commentText.trim(),
        author: commentAuthor.trim() || 'Névtelen'
      })
      setCommentText('')
      setCommentAuthor('')
      fetchComments()
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteComment = async (commentId) => {
    await deleteComment(post.id, commentId)
    fetchComments()
  }

  const formattedDate = new Date(post.createdAt).toLocaleString('hu-HU')

  return (
    <div className="post-card">
      <div className="post-header">
        <div>
          <h3>{post.title}</h3>
          <span className="post-meta">{post.author} · {formattedDate}</span>
        </div>
        <button className="btn-danger" onClick={handleDeletePost} disabled={deleting}>
          {deleting ? '...' : '🗑️'}
        </button>
      </div>
      <p className="post-content">{post.content}</p>

      <button
        className="btn-toggle"
        onClick={() => setShowComments(v => !v)}
      >
        💬 {showComments ? 'Hozzászólások elrejtése' : `Hozzászólások (${post.commentCount ?? comments.length})`}
      </button>

      {showComments && (
        <div className="comments-section">
          {loadingComments && <p className="comment-status">Betöltés...</p>}
          {!loadingComments && comments.length === 0 && (
            <p className="comment-status">Még nincs hozzászólás.</p>
          )}
          {comments.map(comment => (
            <div key={comment.id} className="comment">
              <div className="comment-header">
                <strong>{comment.author}</strong>
                <span className="comment-date">
                  {new Date(comment.createdAt).toLocaleString('hu-HU')}
                </span>
                <button className="btn-sm-danger" onClick={() => handleDeleteComment(comment.id)}>✕</button>
              </div>
              <p>{comment.content}</p>
            </div>
          ))}

          <form className="comment-form" onSubmit={handleAddComment}>
            <input
              type="text"
              placeholder="Szerző (opcionális)"
              value={commentAuthor}
              onChange={e => setCommentAuthor(e.target.value)}
            />
            <textarea
              placeholder="Hozzászólás..."
              value={commentText}
              onChange={e => setCommentText(e.target.value)}
              required
            />
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? '...' : 'Hozzászólás küldése'}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
