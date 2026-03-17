import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || ''

const api = axios.create({
  baseURL: `${BASE_URL}/api`,
  headers: { 'Content-Type': 'application/json' },
})

export const getPosts = () => api.get('/posts')
export const createPost = (data) => api.post('/posts', data)
export const deletePost = (id) => api.delete(`/posts/${id}`)

export const getComments = (postId) => api.get(`/posts/${postId}/comments`)
export const createComment = (postId, data) => api.post(`/posts/${postId}/comments`, data)
export const deleteComment = (postId, commentId) => api.delete(`/posts/${postId}/comments/${commentId}`)
