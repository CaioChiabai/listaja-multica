import { useState, useCallback, useRef, useEffect } from 'react'

interface Todo {
  id: number
  text: string
  completed: boolean
}

const STORAGE_KEY = 'listaja-todos'

function loadTodos(): Todo[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    /* ignore */
  }
  return []
}

function saveTodos(todos: Todo[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
}

export default function App() {
  const [todos, setTodos] = useState<Todo[]>(loadTodos)
  const [input, setInput] = useState('')
  const [error, setError] = useState<string | null>(null)
  // Editing state
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editText, setEditText] = useState('')
  const editInputRef = useRef<HTMLInputElement>(null)

  // Focus edit input when entering edit mode
  useEffect(() => {
    if (editingId !== null && editInputRef.current) {
      editInputRef.current.focus()
      editInputRef.current.select()
    }
  }, [editingId])

  const addTodo = useCallback(() => {
    const trimmed = input.trim()
    if (!trimmed) {
      setError('Digite um título para a tarefa.')
      return
    }
    const next: Todo = {
      id: Date.now(),
      text: trimmed,
      completed: false,
    }
    setTodos((prev) => {
      const updated = [...prev, next]
      saveTodos(updated)
      return updated
    })
    setInput('')
    setError(null)
  }, [input])

  const toggleTodo = useCallback(
    (id: number) => {
      setTodos((prev) => {
        const updated = prev.map((t) =>
          t.id === id ? { ...t, completed: !t.completed } : t,
        )
        saveTodos(updated)
        return updated
      })
    },
    [],
  )

  const startEditing = useCallback((todo: Todo) => {
    setEditingId(todo.id)
    setEditText(todo.text)
  }, [])

  const cancelEditing = useCallback(() => {
    setEditingId(null)
    setEditText('')
  }, [])

  const saveEdit = useCallback(() => {
    const trimmed = editText.trim()
    if (!trimmed) {
      setError('O título não pode ficar vazio.')
      return
    }
    if (editingId !== null) {
      setTodos((prev) => {
        const updated = prev.map((t) =>
          t.id === editingId ? { ...t, text: trimmed } : t,
        )
        saveTodos(updated)
        return updated
      })
    }
    setEditingId(null)
    setEditText('')
    setError(null)
  }, [editingId, editText])

  const handleEditKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      saveEdit()
    } else if (e.key === 'Escape') {
      cancelEditing()
    }
  }

  const deleteTodo = useCallback(
    (id: number) => {
      setTodos((prev) => {
        const updated = prev.filter((t) => t.id !== id)
        saveTodos(updated)
        return updated
      })
    },
    [],
  )

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') addTodo()
  }

  return (
    <div className="lista-ja">
      <h1>ListaJá</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          addTodo()
        }}
        className="add-form"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => {
            setInput(e.target.value)
            if (error) setError(null)
          }}
          placeholder="O que precisa ser feito?"
          onKeyDown={handleKeyDown}
        />
        <button type="submit">Adicionar</button>
      </form>

      {error && <p className="error-message">{error}</p>}

      <ul className="todo-list">
        {todos.map((todo) => {
          const isEditing = editingId === todo.id
          return (
            <li
              key={todo.id}
              className={`todo-item ${isEditing ? 'editing' : ''} ${todo.completed ? 'done' : ''}`}
            >
              {!isEditing ? (
                <>
                  <label>
                    <input
                      type="checkbox"
                      checked={todo.completed}
                      onChange={() => toggleTodo(todo.id)}
                    />
                    <span className="todo-text">{todo.text}</span>
                  </label>
                  <div className="todo-actions">
                    <button
                      className="edit-btn"
                      onClick={() => startEditing(todo)}
                      aria-label="Editar tarefa"
                      title="Editar"
                    >
                      ✎
                    </button>
                    <button
                      className="delete-btn"
                      onClick={() => deleteTodo(todo.id)}
                      aria-label="Excluir tarefa"
                      title="Excluir"
                    >
                      🗑
                    </button>
                  </div>
                </>
              ) : (
                <div className="edit-row">
                  <input
                    ref={editInputRef}
                    type="text"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    onKeyDown={handleEditKeyDown}
                    onBlur={saveEdit}
                  />
                  <button
                    className="save-btn"
                    onClick={saveEdit}
                    aria-label="Salvar edição"
                  >
                    ✓
                  </button>
                  <button
                    className="cancel-btn"
                    onClick={cancelEditing}
                    aria-label="Cancelar edição"
                  >
                    ✕
                  </button>
                </div>
              )}
            </li>
          )
        })}
      </ul>

      {todos.length === 0 && (
        <p className="empty-state">Nenhuma tarefa ainda. Adicione uma acima!</p>
      )}
    </div>
  )
}
