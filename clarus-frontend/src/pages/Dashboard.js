import { useEffect, useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api";
import { AuthContext } from "../context/AuthContext";

function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);

  const [decisions, setDecisions] = useState([]);
  const [form, setForm] = useState({
    title: "",
    description: ""
  });

 
  useEffect(() => {
    if (!user) {
      navigate("/");
    }
  }, [user, navigate]);

  useEffect(() => {
    const fetchDecisions = async () => {
      try {
        const { data } = await API.get("/decisions");
        setDecisions(data);
      } catch (error) {
        console.error(error);
      }
    };

    if (user) {
      fetchDecisions();
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const { data } = await API.post("/decisions", form);
      setDecisions([...decisions, data]);
      setForm({ title: "", description: "" });
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/decisions/${id}`);
      setDecisions(decisions.filter((d) => d._id !== id));
    } catch (error) {
      console.error(error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Your Decisions</h2>

      <button onClick={handleLogout}>Logout</button>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Title"
          value={form.title}
          onChange={(e) =>
            setForm({ ...form, title: e.target.value })
          }
          required
        />

        <input
          type="text"
          placeholder="Description"
          value={form.description}
          onChange={(e) =>
            setForm({ ...form, description: e.target.value })
          }
          required
        />

        <button type="submit">Add Decision</button>
      </form>

      <hr />

      {decisions.map((d) => (
        <div key={d._id}>
          <Link to={`/decision/${d._id}`}>{d.title}</Link>
          <button onClick={() => handleDelete(d._id)}>Delete</button>
        </div>
      ))}
    </div>
  );
}

export default Dashboard;