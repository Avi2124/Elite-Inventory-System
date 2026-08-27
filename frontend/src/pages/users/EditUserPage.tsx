import { type FormEvent, useEffect, useState } from "react";
import { ArrowLeft, Save } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import { getUserById, updateUser } from "../../features/users/userApi";

import { getApiErrorMessage } from "../../utils/apiError";

import type { UserRole } from "../../types/user";

export default function EditUserPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "STAFF" as UserRole,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  /*
   * LOAD USER
   */
  useEffect(() => {
    const loadUser = async () => {
      if (!id) {
        setError("User ID is missing.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await getUserById(id);

        const user = response.data;

        setFormData({
          name: user.name,
          email: user.email,
          role: user.role,
        });
      } catch (error) {
        console.error("Failed to load user:", error);

        setError(getApiErrorMessage(error, "Unable to load user."));
      } finally {
        setLoading(false);
      }
    };

    void loadUser();
  }, [id]);

  /*
   * HANDLE INPUT CHANGE
   */
  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  };

  /*
   * SUBMIT
   */
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!id) {
      setError("User ID is missing.");
      return;
    }

    if (!formData.name.trim()) {
      setError("Name is required.");
      return;
    }

    if (!formData.email.trim()) {
      setError("Email is required.");
      return;
    }

    try {
      setSaving(true);

      await updateUser(id, {
        name: formData.name.trim(),
        email: formData.email.trim(),
        role: formData.role,
      });

      setSuccess("User updated successfully.");

      setTimeout(() => {
        navigate("/users");
      }, 800);
    } catch (error) {
      console.error("Failed to update user:", error);

      setError(getApiErrorMessage(error, "Unable to update user."));
    } finally {
      setSaving(false);
    }
  };

  /*
   * LOADING
   */
  if (loading) {
    return (
      <div className="create-user-page">
        <div className="users-loading">Loading user...</div>
      </div>
    );
  }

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

        <h2>Edit User</h2>

        <p>Update user information in your Elite Inventory system.</p>
      </div>

      {/* ERROR */}
      {error && <div className="form-alert form-alert--error">{error}</div>}

      {/* SUCCESS */}
      {success && (
        <div className="form-alert form-alert--success">{success}</div>
      )}

      {/* USER INFORMATION CARD */}
      <div className="create-form-card">
        <div className="create-form-card__header">
          <h3>User Information</h3>

          <p>Update the details for this user.</p>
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
              disabled={saving}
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
              disabled={saving}
            />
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
              disabled={saving}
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
              disabled={saving}
            >
              Cancel
            </button>

            <button type="submit" className="primary-button" disabled={saving}>
              <Save size={18} />

              {saving ? "Updating..." : "Update User"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
