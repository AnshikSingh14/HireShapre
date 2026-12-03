import { useEffect, useState } from "react";
import { Upload, Building2 } from "lucide-react";
import api, { getFileUrl } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import Loader from "../../components/common/Loader";
import StatusBadge from "../../components/common/StatusBadge";

const CompanyProfilePage = () => {
  const { showToast } = useToast();
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    industry: "",
    location: "",
    website: "",
    description: "",
  });

  const loadCompany = () => {
    setLoading(true);
    api
      .get("/companies/my")
      .then((res) => {
        const c = res.data.company;
        setCompany(c);
        if (c) {
          setForm({
            name: c.name || "",
            industry: c.industry || "",
            location: c.location || "",
            website: c.website || "",
            description: c.description || "",
          });
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCompany();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.post("/companies", form);
      showToast(data.message, "success");
      setCompany(data.company);
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to save company", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("logo", file);
    try {
      const { data } = await api.post("/companies/logo", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      showToast(data.message, "success");
      setCompany(data.company);
    } catch (error) {
      showToast(error.response?.data?.message || "Logo upload failed", "error");
    }
  };

  if (loading) return <Loader text="Loading company profile..." />;

  return (
    <div className="d-flex flex-column gap-4">
      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white d-flex justify-content-between align-items-center py-3">
          <span className="fw-bold d-flex align-items-center gap-2">
            <Building2 size={18} /> Company Profile
          </span>
          {company && <StatusBadge status={company.verificationStatus} />}
        </div>

        <div className="card-body">
          {company?.adminRemarks && (
            <div className="alert alert-info small">
              <strong>Admin Remarks:</strong> {company.adminRemarks}
            </div>
          )}

          {company && (
            <div className="d-flex align-items-center gap-3 mb-4 pb-3 border-bottom">
              {company.logo ? (
                <img
                  src={getFileUrl(company.logo)}
                  alt={company.name}
                  className="rounded border object-fit-cover"
                  style={{ width: "68px", height: "68px" }}
                />
              ) : (
                <div
                  className="rounded bg-primary bg-opacity-10 text-primary fw-bold fs-4 d-flex align-items-center justify-content-center"
                  style={{ width: "68px", height: "68px" }}
                >
                  {company.name.charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <div className="fw-semibold mb-1">Company Logo</div>
                <label className="btn btn-outline-primary btn-sm">
                  <Upload size={14} className="me-1" /> Upload Logo
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handleLogoUpload}
                  />
                </label>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Company Name</label>
              <input
                type="text"
                className="form-control"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">Industry</label>
              <input
                type="text"
                className="form-control"
                required
                placeholder="e.g. Software / FinTech / Healthcare"
                value={form.industry}
                onChange={(e) => setForm({ ...form, industry: e.target.value })}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">Headquarters Location</label>
              <input
                type="text"
                className="form-control"
                required
                placeholder="City, Country"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">Website</label>
              <input
                type="url"
                className="form-control"
                placeholder="https://company.com"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
              />
            </div>

            <div className="col-12">
              <label className="form-label small fw-semibold">Description</label>
              <textarea
                rows="4"
                className="form-control"
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <div className="col-12">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving
                  ? "Saving..."
                  : company
                  ? "Update Company Profile"
                  : "Register Company"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CompanyProfilePage;
