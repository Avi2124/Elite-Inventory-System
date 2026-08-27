import { type FormEvent, useState } from "react";
import { ArrowLeft, Save } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { createUser } from "../../features/users/userApi";
import { getApiErrorMessage } from "../../utils/apiError";
import type { UserRole } from "../../types/user";

export default function CreateUserPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "STAFF" as UserRole,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!formData.name.trim()) {
      setError("Name is required.");
      return;
    }

    if (!formData.email.trim()) {
      setError("Email is required.");
      return;
    }

    if (!formData.password) {
      setError("Password is required.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    try {
      setLoading(true);

      await createUser({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        role: formData.role,
      });

      setSuccess("User created successfully.");

      setTimeout(() => {
        navigate("/users");
      }, 800);
    } catch (error) {
      console.error("Failed to create user:", error);
      setError(getApiErrorMessage(error, "Unable to create user."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-user-page">
      {/* PAGE HEADER */}
      <div className="create-page-header">
        <button
          type="button"
          className="back-link"
          onClick={() => navigate("/users")}
        >
          <ArrowLeft size={16} />
          Back to Users
        </button>

        <h2>Create User</h2>

        <p>Add a new user to your Elite Inventory system.</p>
      </div>

      {/* ALERTS */}
      {error && <div className="form-alert form-alert--error">{error}</div>}

      {success && (
        <div className="form-alert form-alert--success">{success}</div>
      )}

      {/* USER INFORMATION */}
      <div className="create-form-card">
        <div className="create-form-card__header">
          <h3>User Information</h3>

          <p>Enter the details for the new user.</p>
        </div>

        <form className="create-form" onSubmit={handleSubmit}>
          {/* NAME */}
          <div className="form-group">
            <label htmlFor="name">
              Full Name <span>*</span>
            </label>

            <input
              id="name"
              name="name"
              type="text"
              placeholder="Enter full name"
              value={formData.name}
              onChange={handleChange}
              disabled={loading}
            />
          </div>

          {/* EMAIL */}
          <div className="form-group">
            <label htmlFor="email">
              Email Address <span>*</span>
            </label>

            <input
              id="email"
              name="email"
              type="email"
              placeholder="Enter email address"
              value={formData.email}
              onChange={handleChange}
              disabled={loading}
            />
          </div>

          {/* PASSWORD */}
          <div className="form-group">
            <label htmlFor="password">
              Password <span>*</span>
            </label>

            <input
              id="password"
              name="password"
              type="password"
              placeholder="Enter password"
              value={formData.password}
              onChange={handleChange}
              disabled={loading}
            />

            <small>Password must be at least 6 characters.</small>
          </div>

          {/* ROLE */}
          <div className="form-group">
            <label htmlFor="role">
              Role <span>*</span>
            </label>

            <select
              id="role"
              name="role"
              value={formData.role}
              onChange={handleChange}
              disabled={loading}
            >
              <option value="STAFF">Staff</option>
              <option value="MANAGER">Manager</option>
              <option value="ADMIN">Admin</option>
            </select>

            <small>Select the access role for this user.</small>
          </div>

          {/* ACTIONS */}
          <div className="create-form__actions">
            <button
              type="button"
              className="secondary-button"
              onClick={() => navigate("/users")}
              disabled={loading}
            >
              Cancel
            </button>

            <button type="submit" className="primary-button" disabled={loading}>
              <Save size={18} />

              {loading ? "Creating..." : "Create User"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
