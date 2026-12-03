import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  updateAccountProfile,
  deactivateAccount,
} from "../../features/auth/authSlice";
import { useToast } from "../../context/ToastContext";
import ConfirmModal from "../../components/common/ConfirmModal";

const AccountSettingsPage = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const res = await dispatch(
      updateAccountProfile({
        name,
        currentPassword: currentPassword || undefined,
        newPassword: newPassword || undefined,
      })
    );
    setSaving(false);

    if (updateAccountProfile.fulfilled.match(res)) {
      showToast("Account updated successfully!", "success");
      setCurrentPassword("");
      setNewPassword("");
    } else {
      showToast(res.payload || "Failed to update account", "error");
    }
  };

  const handleDeactivate = async () => {
    const res = await dispatch(deactivateAccount());
    setShowConfirm(false);
    if (deactivateAccount.fulfilled.match(res)) {
      showToast("Account deactivated.", "info");
      navigate("/login");
    } else {
      showToast(res.payload || "Could not deactivate account", "error");
    }
  };

  return (
    <div className="container py-4">
      <div className="row justify-content-center">
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-header bg-white fw-bold py-3">
              Account Settings
            </div>
            <div className="card-body">
              <form onSubmit={handleSave}>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Full Name</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold">Email</label>
                  <input
                    type="email"
                    className="form-control"
                    disabled
                    value={user?.email || ""}
                  />
                </div>

                <hr className="my-4" />
                <h6 className="fw-bold mb-3">Change Password (Optional)</h6>

                <div className="mb-3">
                  <label className="form-label small fw-semibold">
                    Current Password
                  </label>
                  <input
                    type="password"
                    className="form-control"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold">New Password</label>
                  <input
                    type="password"
                    className="form-control"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>

                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </form>
            </div>
          </div>

          {user?.role !== "admin" && (
            <div className="card border-danger border-opacity-25 shadow-sm">
              <div className="card-body d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="fw-bold text-danger mb-1">Deactivate Account</h6>
                  <small className="text-muted">
                    Temporarily deactivate your account. You can reactivate anytime by
                    logging back in.
                  </small>
                </div>
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm"
                  onClick={() => setShowConfirm(true)}
                >
                  Deactivate
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        show={showConfirm}
        title="Deactivate Account"
        message="Are you sure you want to deactivate your account? You will be logged out."
        confirmText="Deactivate"
        onConfirm={handleDeactivate}
        onCancel={() => setShowConfirm(false)}
      />
    </div>
  );
};

export default AccountSettingsPage;
