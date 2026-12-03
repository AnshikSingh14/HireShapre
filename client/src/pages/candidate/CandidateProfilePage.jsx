import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Upload, Plus, Trash2, FileText } from "lucide-react";
import api, { getFileUrl } from "../../services/api";
import { fetchCandidateProfile } from "../../features/candidate/candidateSlice";
import { useToast } from "../../context/ToastContext";
import Loader from "../../components/common/Loader";

const CandidateProfilePage = () => {
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const { profile, completionPercentage, loading } = useSelector(
    (state) => state.candidate
  );

  const [form, setForm] = useState({
    phone: "",
    location: "",
    headline: "",
    bio: "",
    totalExperienceYears: 0,
    skillsText: "",
    achievementsText: "",
    linkedin: "",
    github: "",
    portfolio: "",
    education: [],
    experience: [],
    certifications: [],
    projects: [],
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    dispatch(fetchCandidateProfile());
  }, [dispatch]);

  useEffect(() => {
    if (profile) {
      setForm({
        phone: profile.phone || "",
        location: profile.location || "",
        headline: profile.headline || "",
        bio: profile.bio || "",
        totalExperienceYears: profile.totalExperienceYears || 0,
        skillsText: (profile.skills || []).join(", "),
        achievementsText: (profile.achievements || []).join("\n"),
        linkedin: profile.profileLinks?.linkedin || "",
        github: profile.profileLinks?.github || "",
        portfolio: profile.profileLinks?.portfolio || "",
        education: profile.education || [],
        experience: profile.experience || [],
        certifications: profile.certifications || [],
        projects: profile.projects || [],
      });
    }
  }, [profile]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        phone: form.phone,
        location: form.location,
        headline: form.headline,
        bio: form.bio,
        totalExperienceYears: Number(form.totalExperienceYears) || 0,
        skills: form.skillsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        achievements: form.achievementsText
          .split("\n")
          .map((a) => a.trim())
          .filter(Boolean),
        profileLinks: {
          linkedin: form.linkedin,
          github: form.github,
          portfolio: form.portfolio,
        },
        education: form.education,
        experience: form.experience,
        certifications: form.certifications,
        projects: form.projects,
      };

      const { data } = await api.put("/candidate/profile", payload);
      showToast(data.message, "success");
      dispatch(fetchCandidateProfile());
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to update profile", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("resume", file);
    try {
      const { data } = await api.post("/candidate/resume", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      showToast(data.message, "success");
      dispatch(fetchCandidateProfile());
    } catch (error) {
      showToast(error.response?.data?.message || "Resume upload failed", "error");
    }
  };

  const handlePictureUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("picture", file);
    try {
      const { data } = await api.post("/candidate/picture", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      showToast(data.message, "success");
      dispatch(fetchCandidateProfile());
    } catch (error) {
      showToast(error.response?.data?.message || "Image upload failed", "error");
    }
  };

  const addArrayItem = (key, template) => {
    setForm((prev) => ({ ...prev, [key]: [...prev[key], template] }));
  };

  const updateArrayItem = (key, index, field, value) => {
    setForm((prev) => {
      const updated = prev[key].map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      );
      return { ...prev, [key]: updated };
    });
  };

  const removeArrayItem = (key, index) => {
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].filter((_, idx) => idx !== index),
    }));
  };

  if (loading && !profile) return <Loader text="Loading profile..." />;

  return (
    <div className="d-flex flex-column gap-4">
      {/* Header & Completion */}
      <div className="card border-0 shadow-sm">
        <div className="card-body d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div className="d-flex align-items-center gap-3">
            {profile?.profilePicture ? (
              <img
                src={getFileUrl(profile.profilePicture)}
                alt="Avatar"
                className="rounded-circle object-fit-cover border"
                style={{ width: "68px", height: "68px" }}
              />
            ) : (
              <div
                className="rounded-circle bg-primary bg-opacity-10 text-primary fw-bold fs-4 d-flex align-items-center justify-content-center"
                style={{ width: "68px", height: "68px" }}
              >
                {profile?.userId?.name?.charAt(0).toUpperCase() || "U"}
              </div>
            )}
            <div>
              <h5 className="fw-bold mb-1">{profile?.userId?.name}</h5>
              <div className="text-muted small mb-1">{profile?.userId?.email}</div>
              <label className="btn btn-outline-secondary btn-sm">
                <Upload size={14} className="me-1" /> Change Photo
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handlePictureUpload}
                />
              </label>
            </div>
          </div>

          <div style={{ minWidth: "220px" }}>
            <div className="d-flex justify-content-between small fw-semibold mb-1">
              <span>Profile Completion</span>
              <span>{completionPercentage}%</span>
            </div>
            <div className="progress" style={{ height: "8px" }}>
              <div
                className="progress-bar bg-success"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Resume Upload Card */}
      <div className="card border-0 shadow-sm">
        <div className="card-body d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <h6 className="fw-bold mb-1 d-flex align-items-center gap-2">
              <FileText size={18} className="text-primary" /> Resume (PDF, Max 5MB)
            </h6>
            {profile?.resume?.fileUrl ? (
              <div className="small">
                Current file:{" "}
                <a
                  href={getFileUrl(profile.resume.fileUrl)}
                  target="_blank"
                  rel="noreferrer"
                >
                  {profile.resume.originalName}
                </a>
              </div>
            ) : (
              <small className="text-muted">No resume uploaded yet.</small>
            )}
          </div>
          <label className="btn btn-primary btn-sm">
            <Upload size={14} className="me-1" />
            {profile?.resume?.fileUrl ? "Replace Resume" : "Upload Resume"}
            <input
              type="file"
              accept="application/pdf"
              hidden
              onChange={handleResumeUpload}
            />
          </label>
        </div>
      </div>

      {/* Main Profile Form */}
      <form onSubmit={handleSaveProfile} className="d-flex flex-column gap-4">
        <div className="card border-0 shadow-sm">
          <div className="card-header bg-white fw-bold py-3">
            Basic Information &amp; Skills
          </div>
          <div className="card-body row g-3">
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Professional Headline</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Full-Stack MERN Developer"
                value={form.headline}
                onChange={(e) => setForm({ ...form, headline: e.target.value })}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Phone</label>
              <input
                type="text"
                className="form-control"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Experience (Years)</label>
              <input
                type="number"
                min="0"
                step="0.5"
                className="form-control"
                value={form.totalExperienceYears}
                onChange={(e) =>
                  setForm({ ...form, totalExperienceYears: e.target.value })
                }
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Location</label>
              <input
                type="text"
                className="form-control"
                placeholder="City, Country"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">
                Skills (comma-separated)
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="React, Node.js, Express, MongoDB"
                value={form.skillsText}
                onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
              />
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold">Bio / Summary</label>
              <textarea
                rows="3"
                className="form-control"
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">LinkedIn URL</label>
              <input
                type="url"
                className="form-control"
                placeholder="https://linkedin.com/in/..."
                value={form.linkedin}
                onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">GitHub URL</label>
              <input
                type="url"
                className="form-control"
                placeholder="https://github.com/..."
                value={form.github}
                onChange={(e) => setForm({ ...form, github: e.target.value })}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Portfolio URL</label>
              <input
                type="url"
                className="form-control"
                value={form.portfolio}
                onChange={(e) => setForm({ ...form, portfolio: e.target.value })}
              />
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold">
                Achievements (one per line)
              </label>
              <textarea
                rows="2"
                className="form-control"
                value={form.achievementsText}
                onChange={(e) =>
                  setForm({ ...form, achievementsText: e.target.value })
                }
              />
            </div>
          </div>
        </div>

        {/* Education */}
        <div className="card border-0 shadow-sm">
          <div className="card-header bg-white d-flex justify-content-between align-items-center py-3">
            <span className="fw-bold">Education</span>
            <button
              type="button"
              className="btn btn-sm btn-outline-primary"
              onClick={() =>
                addArrayItem("education", {
                  degree: "",
                  institution: "",
                  fieldOfStudy: "",
                  startYear: "",
                  endYear: "",
                  grade: "",
                })
              }
            >
              <Plus size={14} /> Add Education
            </button>
          </div>
          <div className="card-body">
            {form.education.length === 0 ? (
              <p className="text-muted small mb-0">No education entries added.</p>
            ) : (
              form.education.map((edu, idx) => (
                <div key={idx} className="border rounded p-3 mb-3">
                  <div className="row g-2">
                    <div className="col-md-4">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Degree (e.g. B.Tech)"
                        required
                        value={edu.degree}
                        onChange={(e) =>
                          updateArrayItem("education", idx, "degree", e.target.value)
                        }
                      />
                    </div>
                    <div className="col-md-4">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Institution"
                        required
                        value={edu.institution}
                        onChange={(e) =>
                          updateArrayItem(
                            "education",
                            idx,
                            "institution",
                            e.target.value
                          )
                        }
                      />
                    </div>
                    <div className="col-md-4">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Field of Study"
                        value={edu.fieldOfStudy}
                        onChange={(e) =>
                          updateArrayItem(
                            "education",
                            idx,
                            "fieldOfStudy",
                            e.target.value
                          )
                        }
                      />
                    </div>
                    <div className="col-md-3">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Start Year"
                        value={edu.startYear}
                        onChange={(e) =>
                          updateArrayItem("education", idx, "startYear", e.target.value)
                        }
                      />
                    </div>
                    <div className="col-md-3">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="End Year"
                        value={edu.endYear}
                        onChange={(e) =>
                          updateArrayItem("education", idx, "endYear", e.target.value)
                        }
                      />
                    </div>
                    <div className="col-md-4">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="CGPA / Percentage"
                        value={edu.grade}
                        onChange={(e) =>
                          updateArrayItem("education", idx, "grade", e.target.value)
                        }
                      />
                    </div>
                    <div className="col-md-2 text-end">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => removeArrayItem("education", idx)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Work Experience */}
        <div className="card border-0 shadow-sm">
          <div className="card-header bg-white d-flex justify-content-between align-items-center py-3">
            <span className="fw-bold">Work Experience</span>
            <button
              type="button"
              className="btn btn-sm btn-outline-primary"
              onClick={() =>
                addArrayItem("experience", {
                  jobTitle: "",
                  company: "",
                  startDate: "",
                  endDate: "",
                  description: "",
                })
              }
            >
              <Plus size={14} /> Add Experience
            </button>
          </div>
          <div className="card-body">
            {form.experience.length === 0 ? (
              <p className="text-muted small mb-0">No work experience added.</p>
            ) : (
              form.experience.map((exp, idx) => (
                <div key={idx} className="border rounded p-3 mb-3">
                  <div className="row g-2">
                    <div className="col-md-4">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Job Title"
                        required
                        value={exp.jobTitle}
                        onChange={(e) =>
                          updateArrayItem("experience", idx, "jobTitle", e.target.value)
                        }
                      />
                    </div>
                    <div className="col-md-4">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Company"
                        required
                        value={exp.company}
                        onChange={(e) =>
                          updateArrayItem("experience", idx, "company", e.target.value)
                        }
                      />
                    </div>
                    <div className="col-md-2">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Start (e.g. Jan 2024)"
                        value={exp.startDate}
                        onChange={(e) =>
                          updateArrayItem("experience", idx, "startDate", e.target.value)
                        }
                      />
                    </div>
                    <div className="col-md-2">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="End / Present"
                        value={exp.endDate}
                        onChange={(e) =>
                          updateArrayItem("experience", idx, "endDate", e.target.value)
                        }
                      />
                    </div>
                    <div className="col-md-10">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Brief description of responsibilities"
                        value={exp.description}
                        onChange={(e) =>
                          updateArrayItem(
                            "experience",
                            idx,
                            "description",
                            e.target.value
                          )
                        }
                      />
                    </div>
                    <div className="col-md-2 text-end">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => removeArrayItem("experience", idx)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Projects & Certifications */}
        <div className="card border-0 shadow-sm">
          <div className="card-header bg-white d-flex justify-content-between align-items-center py-3">
            <span className="fw-bold">Projects</span>
            <button
              type="button"
              className="btn btn-sm btn-outline-primary"
              onClick={() =>
                addArrayItem("projects", {
                  title: "",
                  description: "",
                  projectUrl: "",
                })
              }
            >
              <Plus size={14} /> Add Project
            </button>
          </div>
          <div className="card-body">
            {form.projects.length === 0 ? (
              <p className="text-muted small mb-0">No projects added.</p>
            ) : (
              form.projects.map((proj, idx) => (
                <div key={idx} className="border rounded p-3 mb-3">
                  <div className="row g-2">
                    <div className="col-md-4">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Project Title"
                        required
                        value={proj.title}
                        onChange={(e) =>
                          updateArrayItem("projects", idx, "title", e.target.value)
                        }
                      />
                    </div>
                    <div className="col-md-6">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Project URL"
                        value={proj.projectUrl}
                        onChange={(e) =>
                          updateArrayItem("projects", idx, "projectUrl", e.target.value)
                        }
                      />
                    </div>
                    <div className="col-md-2 text-end">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => removeArrayItem("projects", idx)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="col-12">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Description"
                        value={proj.description}
                        onChange={(e) =>
                          updateArrayItem("projects", idx, "description", e.target.value)
                        }
                      />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card border-0 shadow-sm">
          <div className="card-header bg-white d-flex justify-content-between align-items-center py-3">
            <span className="fw-bold">Certifications</span>
            <button
              type="button"
              className="btn btn-sm btn-outline-primary"
              onClick={() =>
                addArrayItem("certifications", {
                  name: "",
                  issuer: "",
                  issueDate: "",
                })
              }
            >
              <Plus size={14} /> Add Certification
            </button>
          </div>
          <div className="card-body">
            {form.certifications.length === 0 ? (
              <p className="text-muted small mb-0">No certifications added.</p>
            ) : (
              form.certifications.map((cert, idx) => (
                <div key={idx} className="border rounded p-3 mb-2">
                  <div className="row g-2 align-items-center">
                    <div className="col-md-4">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Certification Name"
                        required
                        value={cert.name}
                        onChange={(e) =>
                          updateArrayItem("certifications", idx, "name", e.target.value)
                        }
                      />
                    </div>
                    <div className="col-md-4">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Issuer (e.g. Coursera)"
                        value={cert.issuer}
                        onChange={(e) =>
                          updateArrayItem("certifications", idx, "issuer", e.target.value)
                        }
                      />
                    </div>
                    <div className="col-md-2">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Year"
                        value={cert.issueDate}
                        onChange={(e) =>
                          updateArrayItem(
                            "certifications",
                            idx,
                            "issueDate",
                            e.target.value
                          )
                        }
                      />
                    </div>
                    <div className="col-md-2 text-end">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => removeArrayItem("certifications", idx)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="d-flex justify-content-end">
          <button type="submit" className="btn btn-primary px-4" disabled={saving}>
            {saving ? "Saving Profile..." : "Save Profile"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CandidateProfilePage;
