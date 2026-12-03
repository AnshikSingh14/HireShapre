import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchMyApplications } from "../../features/applications/applicationSlice";
import { getFileUrl } from "../../services/api";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";
import StatusBadge from "../../components/common/StatusBadge";

const MyApplicationsPage = () => {
  const dispatch = useDispatch();
  const { myApplications, loading } = useSelector((state) => state.applications);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    dispatch(fetchMyApplications());
  }, [dispatch]);

  if (loading) return <Loader text="Loading your applications..." />;

  return (
    <div>
      <h4 className="fw-bold mb-3">My Applications ({myApplications.length})</h4>

      {myApplications.length === 0 ? (
        <EmptyState
          title="No applications submitted yet"
          description="Explore open positions and submit your first application."
          action={
            <Link to="/jobs" className="btn btn-primary btn-sm">
              Browse Jobs
            </Link>
          }
        />
      ) : (
        <div className="d-flex flex-column gap-3">
          {myApplications.map((app) => {
            const isExpanded = expandedId === app._id;
            return (
              <div key={app._id} className="card border-0 shadow-sm">
                <div className="card-body">
                  <div className="d-flex flex-wrap justify-content-between align-items-start gap-2">
                    <div>
                      <h6 className="fw-bold mb-1">
                        <Link
                          to={`/jobs/${app.jobId?._id}`}
                          className="text-decoration-none text-dark"
                        >
                          {app.jobId?.title || "Job"}
                        </Link>
                      </h6>
                      <div className="text-muted small">
                        {app.jobId?.companyId?.name} &bull; {app.jobId?.location} &bull;
                        Applied on {new Date(app.appliedAt).toLocaleDateString()}
                      </div>
                    </div>

                    <div className="d-flex align-items-center gap-2">
                      <StatusBadge status={app.status} />
                      <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm"
                        onClick={() => setExpandedId(isExpanded ? null : app._id)}
                      >
                        {isExpanded ? "Hide Details" : "Track Status"}
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="mt-3 pt-3 border-top">
                      <div className="mb-3 small">
                        <strong>Submitted Resume:</strong>{" "}
                        <a
                          href={getFileUrl(app.resume?.fileUrl)}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {app.resume?.originalName || "View PDF"}
                        </a>
                      </div>

                      {app.candidateFeedback && (
                        <div className="alert alert-info small py-2">
                          <strong>Recruiter Feedback:</strong> {app.candidateFeedback}
                        </div>
                      )}

                      {app.feedbacks?.length > 0 && (
                        <div className="mb-3">
                          <strong className="small d-block mb-1">
                            Interview Evaluation Summary:
                          </strong>
                          {app.feedbacks.map((fb) => (
                            <div
                              key={fb._id}
                              className="p-2 bg-light rounded border small mb-1"
                            >
                              <div>
                                <strong>Score:</strong> {fb.totalScore}/100 &bull;{" "}
                                <strong>Recommendation:</strong> {fb.recommendation}
                              </div>
                              <div>{fb.comments}</div>
                            </div>
                          ))}
                        </div>
                      )}

                      <strong className="small d-block mb-2">
                        Application Status History:
                      </strong>
                      <ul className="list-group list-group-flush small">
                        {(app.statusHistory || []).map((step, i) => (
                          <li
                            key={i}
                            className="list-group-item px-0 d-flex justify-content-between"
                          >
                            <span>
                              <StatusBadge status={step.status} />{" "}
                              <span className="ms-2 text-muted">{step.remarks}</span>
                            </span>
                            <span className="text-muted">
                              {new Date(step.changedAt).toLocaleString()}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyApplicationsPage;
