import React, { useState, useEffect } from "react";
import axios from "axios";

function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [newTask, setNewTask] = useState({ title: "", description: "", status: "todo" });
  const [editTask, setEditTask] = useState(null);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const token = localStorage.getItem("token");
  const API_URL = "http://localhost:3000/api/tasks";

  // Helper function to get task ID (handles both _id and id)
  const getTaskId = (task) => {
    return task._id || task.id;
  };

  // Fetch tasks
  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await axios.get(API_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log("Fetched tasks:", res.data); // Debug log
      setTasks(res.data);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      alert(error.response?.data?.message || "Failed to fetch tasks");
    }
  };

  // Add Task
  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return alert("Title is required!");
    try {
      const res = await axios.post(API_URL, newTask, {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log("Added task:", res.data); // Debug log
      setNewTask({ title: "", description: "", status: "todo" });
      setShowAddModal(false);
      await fetchTasks();
    } catch (error) {
      console.error("Error adding task:", error);
      alert(error.response?.data?.message || "Failed to add task");
    }
  };

  // Delete Task
  const handleDelete = async (task) => {
    const taskId = getTaskId(task);
    console.log("Deleting task with ID:", taskId, "Task:", task); // Debug log
    
    if (!taskId) {
      alert("Cannot delete task: ID is missing");
      console.error("Task ID is undefined:", task);
      return;
    }

    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    try {
      await axios.delete(`${API_URL}/${taskId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      // Refetch all tasks to ensure consistency
      await fetchTasks();
      
    } catch (error) {
      console.error("Error deleting task:", error);
      alert(error.response?.data?.message || "Failed to delete task");
    }
  };

  // Update Task (Edit)
  const handleUpdateTask = async (e) => {
    if (e) e.preventDefault();
    const taskId = getTaskId(editTask);
    console.log("Updating task with ID:", taskId, "Task:", editTask); // Debug log
    
    if (!taskId) {
      alert("Cannot update task: ID is missing");
      console.error("Edit task ID is undefined:", editTask);
      return;
    }

    try {
      const res = await axios.put(`${API_URL}/${taskId}`, editTask, {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log("Updated task response:", res.data); // Debug log
      // Backend returns { message: "...", task: {...} }
      setTasks(tasks.map((task) => (getTaskId(task) === taskId ? res.data.task : task)));
      setShowEditModal(false);
      setEditTask(null);
    } catch (error) {
      console.error("Error updating task:", error);
      alert(error.response?.data?.message || "Failed to update task");
    }
  };

  // Filter + Search
  const filteredTasks = tasks.filter((task) => {
    const matchesFilter = filter === "all" || task.status === filter;
    const title = typeof task.title === "string" ? task.title : "";
    const description = typeof task.description === "string" ? task.description : "";
    const matchesSearch =
      title.toLowerCase().includes(search.toLowerCase()) ||
      description.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div style={{ padding: "30px", fontFamily: "Arial, sans-serif", background: "#f8f9fa", minHeight: "100vh" }}>
      <h1 style={{ textAlign: "center", marginBottom: "20px", color: "#333" }}>Dashboard</h1>

      {/* Top controls */}
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ padding: "8px", borderRadius: "5px", border: "1px solid #ccc", width: "60%" }}
        />

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          style={{ padding: "8px", borderRadius: "5px", border: "1px solid #ccc", marginRight: "10px" }}
        >
          <option value="all">All</option>
          <option value="todo">Todo</option>
          <option value="inprogress">In Progress</option>
          <option value="done">Done</option>
        </select>

        <button
          onClick={() => setShowAddModal(true)}
          style={{ padding: "10px 15px", background: "#007bff", color: "white", border: "none", borderRadius: "5px" }}
        >
          + Add Task
        </button>
      </div>

      {/* Task List */}
      <div>
        {filteredTasks.length > 0 ? (
          filteredTasks.map((task, index) => {
            const taskId = getTaskId(task);
            return (
              <div
                key={taskId || index}
                style={{
                  background: "white",
                  padding: "15px",
                  marginBottom: "10px",
                  borderRadius: "8px",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
                }}
              >
                <h3 style={{ margin: "0 0 5px", color: "#333" }}>{task.title}</h3>
                <p style={{ margin: "0 0 10px", color: "#555" }}>{task.description}</p>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span
                    style={{
                      padding: "5px 10px",
                      borderRadius: "5px",
                      background:
                        task.status === "done"
                          ? "#28a745"
                          : task.status === "inprogress"
                          ? "#ffc107"
                          : "#dc3545",
                      color: "white",
                    }}
                  >
                    {task.status}
                  </span>

                  <div>
                    <button
                      onClick={() => {
                        console.log("Edit button clicked for task:", task); // Debug log
                        setEditTask({ ...task }); // Create a copy of the task
                        setShowEditModal(true);
                      }}
                      style={{
                        background: "#17a2b8",
                        color: "white",
                        border: "none",
                        borderRadius: "5px",
                        padding: "5px 10px",
                        marginRight: "8px",
                        cursor: "pointer",
                      }}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        console.log("Delete button clicked for task:", task); // Debug log
                        handleDelete(task);
                      }}
                      style={{
                        background: "#dc3545",
                        color: "white",
                        border: "none",
                        borderRadius: "5px",
                        padding: "5px 10px",
                        cursor: "pointer",
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <p style={{ textAlign: "center", color: "#777" }}>No tasks found</p>
        )}
      </div>

      {/* Add Task Modal */}
      {showAddModal && (
        <div
          style={{
            position: "fixed",
            top: "0",
            left: "0",
            width: "100%",
            height: "100%",
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <div
            style={{
              background: "white",
              padding: "20px",
              borderRadius: "10px",
              width: "350px",
              boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
            }}
          >
            <h2 style={{ marginBottom: "15px", textAlign: "center" }}>Add Task</h2>
            <div>
              <input
                type="text"
                placeholder="Title"
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                style={{ width: "100%", padding: "8px", marginBottom: "10px", borderRadius: "5px", border: "1px solid #ccc" }}
              />
              <textarea
                placeholder="Description"
                value={newTask.description}
                onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                style={{ width: "100%", padding: "8px", marginBottom: "10px", borderRadius: "5px", border: "1px solid #ccc" }}
              />
              <select
                value={newTask.status}
                onChange={(e) => setNewTask({ ...newTask, status: e.target.value })}
                style={{ width: "100%", padding: "8px", marginBottom: "15px", borderRadius: "5px", border: "1px solid #ccc" }}
              >
                <option value="todo">Todo</option>
                <option value="inprogress">In Progress</option>
                <option value="done">Done</option>
              </select>

              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <button
                  onClick={() => {
                    setShowAddModal(false);
                    setNewTask({ title: "", description: "", status: "todo" });
                  }}
                  style={{
                    padding: "8px 12px",
                    background: "#6c757d",
                    color: "white",
                    border: "none",
                    borderRadius: "5px",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddTask}
                  style={{
                    padding: "8px 12px",
                    background: "#28a745",
                    color: "white",
                    border: "none",
                    borderRadius: "5px",
                    cursor: "pointer",
                  }}
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Task Modal */}
      {showEditModal && editTask && (
        <div
          style={{
            position: "fixed",
            top: "0",
            left: "0",
            width: "100%",
            height: "100%",
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <div
            style={{
              background: "white",
              padding: "20px",
              borderRadius: "10px",
              width: "350px",
              boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
            }}
          >
            <h2 style={{ marginBottom: "15px", textAlign: "center" }}>Edit Task</h2>
            <div>
              <input
                type="text"
                placeholder="Title"
                value={editTask.title || ""}
                onChange={(e) => setEditTask({ ...editTask, title: e.target.value })}
                style={{ width: "100%", padding: "8px", marginBottom: "10px", borderRadius: "5px", border: "1px solid #ccc" }}
              />
              <textarea
                placeholder="Description"
                value={editTask.description || ""}
                onChange={(e) => setEditTask({ ...editTask, description: e.target.value })}
                style={{ width: "100%", padding: "8px", marginBottom: "10px", borderRadius: "5px", border: "1px solid #ccc" }}
              />
              <select
                value={editTask.status || "todo"}
                onChange={(e) => setEditTask({ ...editTask, status: e.target.value })}
                style={{ width: "100%", padding: "8px", marginBottom: "15px", borderRadius: "5px", border: "1px solid #ccc" }}
              >
                <option value="todo">Todo</option>
                <option value="inprogress">In Progress</option>
                <option value="done">Done</option>
              </select>

              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <button
                  onClick={() => {
                    setShowEditModal(false);
                    setEditTask(null);
                  }}
                  style={{
                    padding: "8px 12px",
                    background: "#6c757d",
                    color: "white",
                    border: "none",
                    borderRadius: "5px",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdateTask}
                  style={{
                    padding: "8px 12px",
                    background: "#28a745",
                    color: "white",
                    border: "none",
                    borderRadius: "5px",
                    cursor: "pointer",
                  }}
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;