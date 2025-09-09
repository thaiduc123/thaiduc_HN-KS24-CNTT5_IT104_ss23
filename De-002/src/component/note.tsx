import React, { useReducer, useState, useEffect } from "react";
import { Input } from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPenToSquare,
  faTrash,
  faCheck,
  faX,
} from "@fortawesome/free-solid-svg-icons";

const { TextArea } = Input;

type Todo = { id: string; text: string; completed: boolean };

type Action =
  | { type: "ADD"; payload: Todo }
  | { type: "REMOVE"; payload: string }
  | { type: "UPDATE"; payload: { id: string; text: string } }
  | { type: "INIT"; payload: Todo[] };

function todoReducer(state: Todo[], action: Action): Todo[] {
  switch (action.type) {
    case "INIT":
      return action.payload;
    case "ADD":
      return [...state, action.payload];
    case "REMOVE":
      return state.filter((t) => t.id !== action.payload);
    case "UPDATE":
      return state.map((t) =>
        t.id === action.payload.id ? { ...t, text: action.payload.text } : t
      );
    default:
      return state;
  }
}

const STORAGE_KEY = "my_todos";

const NoteApp = () => {
  const [todos, dispatch] = useReducer(todoReducer, []);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      dispatch({ type: "INIT", payload: JSON.parse(saved) });
    }
  }, []);
  useEffect(() => {
    if (todos.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [todos]);

  const handleAdd = () => {
    if (!text.trim()) {
      setError("Nội dung ghi chú không được bỏ trống");
      return;
    }
    const newTodo: Todo = { id: Date.now().toString(), text, completed: false };
    dispatch({ type: "ADD", payload: newTodo });
    setText("");
    setError("");
  };
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          backgroundColor: "rgb(255,189,0)",
          width: "350px",
          borderRadius: "10px",
        }}
      >
        <div style={{ marginLeft: "25px" }}>
          <h2>STICKY NOTE</h2>
          <TextArea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            autoSize={{ minRows: 3, maxRows: 5 }}
            style={{
              width: "300px",
              backgroundColor: "black",
              color: "white",
              border: "none",
            }}
          />
          {error && <p style={{ color: "red", marginTop: "5px" }}>{error}</p>}
        </div>
        <ul
          style={{
            marginTop: "20px",
            backgroundColor: "black",
            color: "white",
            listStyle: "none",
            padding: "10px",
          }}
        >
          {todos.map((todo) => (
            <TodoItem key={todo.id} todo={todo} dispatch={dispatch} />
          ))}
        </ul>
      </div>
    </div>
  );
};

type TodoItemProps = { todo: Todo; dispatch: React.Dispatch<Action> };

const TodoItem = ({ todo, dispatch }: TodoItemProps) => {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(todo.text);
  const handleUpdate = () => {
    if (!value.trim()) return;
    dispatch({ type: "UPDATE", payload: { id: todo.id, text: value.trim() } });
    setEditing(false);
  };

  return (
    <li
      style={{
        backgroundColor: "rgb(59,59,59)",
        width: "300px",
        marginBottom: "20px",
        marginTop: "10px",
        padding: "15px",
        borderRadius: "3px",
        borderTop: "3px solid rgb(255,189,0) ",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      {editing ? (
        <>
          <Input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleUpdate()}
            style={{ flex: 1, maxWidth: "250px", marginRight: "20px" }}
          />
          <div style={{ whiteSpace: "nowrap" }}>
            <button
              onClick={handleUpdate}
              style={{
                color: "lime",
                background: "none",
                border: "none",
                fontSize: "20px",
              }}
            >
              <FontAwesomeIcon icon={faCheck}></FontAwesomeIcon>
            </button>
            <button
              onClick={() => setEditing(false)}
              style={{
                color: "red",
                background: "none",
                border: "none",
                fontSize: "20px",
              }}
            >
              <FontAwesomeIcon icon={faX}></FontAwesomeIcon>
            </button>
          </div>
        </>
      ) : (
        <>
          <span
            style={{
              flex: 1,
              maxWidth: "200px",
              wordWrap: "break-word",
              overflowWrap: "break-word",
            }}
          >
            {todo.completed ? <s>{todo.text}</s> : todo.text}
          </span>
          <div style={{ whiteSpace: "nowrap" }}>
            <button
              onClick={() => setEditing(true)}
              style={{
                color: "white",
                background: "none",
                border: "none",
                fontSize: "20px",
              }}
            >
              <FontAwesomeIcon icon={faPenToSquare} />
            </button>
            <button
              onClick={() => dispatch({ type: "REMOVE", payload: todo.id })}
              style={{
                color: "white",
                background: "none",
                border: "none",
                fontSize: "20px",
              }}
            >
              <FontAwesomeIcon icon={faTrash} />
            </button>
          </div>
        </>
      )}
    </li>
  );
};

export default NoteApp;
