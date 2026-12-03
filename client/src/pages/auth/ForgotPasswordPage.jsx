import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resetInfo, setResetInfo] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResetInfo(null);
    try {
      const { data } = await api.post("/auth/forgot-password", { email });
      setResetInfo(data);
    } catch (err) {
      setError(err.response?.data?.message || "Request failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="card border-0 shadow-sm p-4">
            <h4 className="fw-bold mb-2">Forgot Password</h4>
            <p className="text-muted small mb-3">
              Enter your registered email to generate a password reset token.
            </p>

            {error && <div className="alert alert-danger small">{error}</div>}
            {resetInfo && (
              <div className="alert alert-success small">
                <div className="mb-2">{resetInfo.message}</div>
                <Link
                  to={`/reset-password/${resetInfo.resetToken}`}
                  className="btn btn-sm btn-success"
                >
                  Proceed to Reset Password
                </Link>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Email Address</label>
                <input
                  type="email"
                  className="form-control"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary w-100"
                disabled={loading}
              >
                {loading ? "Sending..." : "Generate Reset Link"}
              </button>
            </form>

            <div className="text-center mt-3 small">
              <Link to="/login" className="text-decoration-none">
                Back to Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
