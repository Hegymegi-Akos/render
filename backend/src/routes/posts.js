import { Router } from 'express'
import { v4 as uuidv4 } from 'uuid'

export const postsRouter = Router()

// In-memory adattár (production-ban adatbázist kellene használni)
const posts = []
const comments = {}

/**
 * @swagger
 * components:
 *   schemas:
 *     Post:
 *       type: object
 *       required:
 *         - title
 *         - content
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *           description: Poszt egyedi azonosítója
 *           example: "550e8400-e29b-41d4-a716-446655440000"
 *         title:
 *           type: string
 *           description: Poszt címe
 *           example: "Az első poszt"
 *         content:
 *           type: string
 *           description: Poszt tartalma
 *           example: "Ez az első poszt tartalma."
 *         author:
 *           type: string
 *           description: Szerző neve
 *           example: "Kovács János"
 *         commentCount:
 *           type: integer
 *           description: Hozzászólások száma
 *           example: 3
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Létrehozás dátuma
 *     PostInput:
 *       type: object
 *       required:
 *         - title
 *         - content
 *       properties:
 *         title:
 *           type: string
 *           example: "Az első poszt"
 *         content:
 *           type: string
 *           example: "Ez az első poszt tartalma."
 *         author:
 *           type: string
 *           example: "Kovács János"
 *     Comment:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *           example: "660e8400-e29b-41d4-a716-446655440001"
 *         postId:
 *           type: string
 *           format: uuid
 *         content:
 *           type: string
 *           example: "Nagyon jó poszt!"
 *         author:
 *           type: string
 *           example: "Nagy Béla"
 *         createdAt:
 *           type: string
 *           format: date-time
 *     CommentInput:
 *       type: object
 *       required:
 *         - content
 *       properties:
 *         content:
 *           type: string
 *           example: "Nagyon jó poszt!"
 *         author:
 *           type: string
 *           example: "Nagy Béla"
 *     Error:
 *       type: object
 *       properties:
 *         error:
 *           type: string
 */

/**
 * @swagger
 * /api/posts:
 *   get:
 *     summary: Összes poszt lekérdezése
 *     tags: [Posts]
 *     responses:
 *       200:
 *         description: Posztok listája
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Post'
 */
postsRouter.get('/', (req, res) => {
  const result = posts.map(p => ({
    ...p,
    commentCount: (comments[p.id] || []).length,
  }))
  res.json(result)
})

/**
 * @swagger
 * /api/posts/{id}:
 *   get:
 *     summary: Egy poszt lekérdezése ID alapján
 *     tags: [Posts]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Poszt ID
 *     responses:
 *       200:
 *         description: A poszt adatai
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Post'
 *       404:
 *         description: Poszt nem található
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
postsRouter.get('/:id', (req, res) => {
  const post = posts.find(p => p.id === req.params.id)
  if (!post) return res.status(404).json({ error: 'Poszt nem található' })
  res.json({ ...post, commentCount: (comments[post.id] || []).length })
})

/**
 * @swagger
 * /api/posts:
 *   post:
 *     summary: Új poszt létrehozása
 *     tags: [Posts]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PostInput'
 *     responses:
 *       201:
 *         description: Létrehozott poszt
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Post'
 *       400:
 *         description: Hiányzó kötelező mezők
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
postsRouter.post('/', (req, res) => {
  const { title, content, author = 'Névtelen' } = req.body
  if (!title?.trim() || !content?.trim()) {
    return res.status(400).json({ error: 'A cím és a tartalom kötelező' })
  }
  const post = {
    id: uuidv4(),
    title: title.trim(),
    content: content.trim(),
    author: author.trim() || 'Névtelen',
    createdAt: new Date().toISOString(),
  }
  posts.unshift(post)
  comments[post.id] = []
  res.status(201).json({ ...post, commentCount: 0 })
})

/**
 * @swagger
 * /api/posts/{id}:
 *   delete:
 *     summary: Poszt törlése
 *     tags: [Posts]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Poszt ID
 *     responses:
 *       204:
 *         description: Sikeres törlés
 *       404:
 *         description: Poszt nem található
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
postsRouter.delete('/:id', (req, res) => {
  const index = posts.findIndex(p => p.id === req.params.id)
  if (index === -1) return res.status(404).json({ error: 'Poszt nem található' })
  posts.splice(index, 1)
  delete comments[req.params.id]
  res.status(204).send()
})

/**
 * @swagger
 * /api/posts/{postId}/comments:
 *   get:
 *     summary: Poszt hozzászólásainak lekérdezése
 *     tags: [Comments]
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *         description: Poszt ID
 *     responses:
 *       200:
 *         description: Hozzászólások listája
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Comment'
 *       404:
 *         description: Poszt nem található
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
postsRouter.get('/:postId/comments', (req, res) => {
  const post = posts.find(p => p.id === req.params.postId)
  if (!post) return res.status(404).json({ error: 'Poszt nem található' })
  res.json(comments[req.params.postId] || [])
})

/**
 * @swagger
 * /api/posts/{postId}/comments:
 *   post:
 *     summary: Új hozzászólás hozzáadása
 *     tags: [Comments]
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *         description: Poszt ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CommentInput'
 *     responses:
 *       201:
 *         description: Létrehozott hozzászólás
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Comment'
 *       400:
 *         description: Hiányzó tartalom
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Poszt nem található
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
postsRouter.post('/:postId/comments', (req, res) => {
  const post = posts.find(p => p.id === req.params.postId)
  if (!post) return res.status(404).json({ error: 'Poszt nem található' })
  const { content, author = 'Névtelen' } = req.body
  if (!content?.trim()) {
    return res.status(400).json({ error: 'A tartalom kötelező' })
  }
  const comment = {
    id: uuidv4(),
    postId: req.params.postId,
    content: content.trim(),
    author: author.trim() || 'Névtelen',
    createdAt: new Date().toISOString(),
  }
  if (!comments[req.params.postId]) comments[req.params.postId] = []
  comments[req.params.postId].push(comment)
  res.status(201).json(comment)
})

/**
 * @swagger
 * /api/posts/{postId}/comments/{commentId}:
 *   delete:
 *     summary: Hozzászólás törlése
 *     tags: [Comments]
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *         description: Poszt ID
 *       - in: path
 *         name: commentId
 *         required: true
 *         schema:
 *           type: string
 *         description: Hozzászólás ID
 *     responses:
 *       204:
 *         description: Sikeres törlés
 *       404:
 *         description: Nem található
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
postsRouter.delete('/:postId/comments/:commentId', (req, res) => {
  const { postId, commentId } = req.params
  const post = posts.find(p => p.id === postId)
  if (!post) return res.status(404).json({ error: 'Poszt nem található' })
  const list = comments[postId] || []
  const index = list.findIndex(c => c.id === commentId)
  if (index === -1) return res.status(404).json({ error: 'Hozzászólás nem található' })
  list.splice(index, 1)
  res.status(204).send()
})
