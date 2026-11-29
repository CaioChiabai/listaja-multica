import { useState, useCallback, useRef, useEffect } from 'react'

type Priority = 'high' | 'medium' | 'low' | ''

interface Todo {
  id: number
  text: string
  completed: boolean
  priority: Priority
}

const STORAGE_KEY = 'listaja-todos'

const PRIORITY_LABELS: Record<Priority, string> = {
  high: 'Alta',
  medium: 'Média',
  low: 'Baixa',
  '': 'Sem prioridade',
}

const PRIORITY_COLORS: Record<Priority, string> = {
  high: '#e53e3e',
  medium: '#dd6b20',
  low: '#38a169',
  '': 'transparent',
}

const PRIORITY_ORDER: Record<Priority, number> = {
  high: 0,
  medium: 1,
  low: 2,
  '': 3,
}

function loadTodos(): Todo[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const todos = JSON.parse(raw) as Todo[]
      // Migrate existing todos without priority
      return todos.map((t) => ({ ...t, priority: t.priority || '' }))
    }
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
  const [priority, setPriority] = useState<Priority>('')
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

  // Sort todos by priority, then by original order (id)
  const sortedTodos = [...todos].sort((a, b) => {
    const prioDiff = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
    if (prioDiff !== 0) return prioDiff
    return a.id - b.id
  })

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
      priority,
    }
    setTodos((prev) => {
      const updated = [...prev, next]
      saveTodos(updated)
      return updated
    })
    setInput('')
    setPriority('')
    setError(null)
  }, [input, priority])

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

  const updatePriority = useCallback(
    (id: number, newPriority: Priority) => {
      setTodos((prev) => {
        const updated = prev.map((t) =>
          t.id === id ? { ...t, priority: newPriority } : t,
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
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as Priority)}
          className="priority-select"
          aria-label="Prioridade"
        >
          <option value="">Sem prioridade</option>
          <option value="high">Alta</option>
          <option value="medium">Média</option>
          <option value="low">Baixa</option>
        </select>
        <button type="submit">Adicionar</button>
      </form>

      {error && <p className="error-message">{error}</p>}

      <ul className="todo-list">
        {sortedTodos.map((todo) => {
          const isEditing = editingId === todo.id
          const prioColor = PRIORITY_COLORS[todo.priority]
          const prioLabel = PRIORITY_LABELS[todo.priority]
          return (
            <li
              key={todo.id}
              className={`todo-item ${isEditing ? 'editing' : ''} ${todo.completed ? 'done' : ''} priority-${todo.priority}`}
              style={{ borderLeft: `4px solid ${prioColor}` }}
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
                  <div className="todo-meta">
                    {todo.priority && (
                      <span
                        className="priority-badge"
                        style={{ color: prioColor }}
                        title={`Prioridade: ${prioLabel}`}
                      >
                        {prioLabel}
                      </span>
                    )}
                  </div>
                  <div className="todo-actions">
                    <select
                      value={todo.priority}
                      onChange={(e) =>
                        updatePriority(todo.id, e.target.value as Priority)
                      }
                      className="inline-priority"
                      aria-label="Alterar prioridade"
                      title="Alterar prioridade"
                    >
                      <option value="">Limpar</option>
                      <option value="high">Alta</option>
                      <option value="medium">Média</option>
                      <option value="low">Baixa</option>
                    </select>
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
