import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Calendar, Clock, Award, Edit, XCircle } from "lucide-react";
import api from "../../services/api";
import { fetchMyInterviews } from "../../features/interviews/interviewSlice";
import { useToast } from "../../context/ToastContext";
import Loader from "../../components/common/Loader";
import StatusBadge from "../../components/common/StatusBadge";
import EmptyState from "../../components/common/EmptyState";

const RecruiterInterviewsPage = () => {
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const { interviews, loading } = useSelector((state) => state.interviews);

  const [rescheduleItem, setRescheduleItem] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({
    date: "",
    time: "",
    meetingLink: "",
  });

  const [feedbackItem, setFeedbackItem] = useState(null);
  const [historyList, setHistoryList] = useState([]);
  const [feedbackForm, setFeedbackForm] = useState({
    evaluatorName: "",
    technicalKnowledge: 20,
    problemSolving: 18,
    communication: 15,
    practicalSkills: 10,
    confidenceApproach: 8,
    recommendation: "Hire",
    finalDecision: "Pending",
    comments: "",
  });

  useEffect(() => {
    dispatch(fetchMyInterviews());
  }, [dispatch]);

  const openReschedule = (iv) => {
    setRescheduleItem(iv);
    setRescheduleForm({
      date: iv.date ? iv.date.slice(0, 10) : "",
      time: iv.time,
      meetingLink: iv.meetingLink,
    });
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.patch(`/interviews/${rescheduleItem._id}`, {
        ...rescheduleForm,
        status: "Rescheduled",
      });
      showToast(data.message, "success");
      setRescheduleItem(null);
      dispatch(fetchMyInterviews());
    } catch (error) {
      showToast(error.response?.data?.message || "Reschedule failed", "error");
    }
  };

  const handleCancelInterview = async (id) => {
    try {
      const { data } = await api.patch(`/interviews/${id}/cancel`);
      showToast(data.message, "info");
      dispatch(fetchMyInterviews());
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to cancel", "error");
    }
  };

  const openFeedbackModal = async (iv) => {
    setFeedbackItem(iv);
    setFeedbackForm({
      evaluatorName: iv.interviewerName || "",
      technicalKnowledge: 20,
      problemSolving: 18,
      communication: 15,
      practicalSkills: 10,
      confidenceApproach: 8,
      recommendation: "Hire",
      finalDecision: "Pending",
      comments: "",
    });
    try {
      const { data } = await api.get(`/feedback/application/${iv.applicationId}`);
      setHistoryList(data.feedbacks || []);
    } catch {
      setHistoryList([]);
    }
  };

  const totalScore =
    Number(feedbackForm.technicalKnowledge) +
    Number(feedbackForm.problemSolving) +
    Number(feedbackForm.communication) +
    Number(feedbackForm.practicalSkills) +
    Number(feedbackForm.confidenceApproach);

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post("/feedback", {
        interviewId: feedbackItem._id,
        evaluatorName: feedbackForm.evaluatorName,
        ratings: {
          technicalKnowledge: feedbackForm.technicalKnowledge,
          problemSolving: feedbackForm.problemSolving,
          communication: feedbackForm.communication,
          practicalSkills: feedbackForm.practicalSkills,
          confidenceApproach: feedbackForm.confidenceApproach,
        },
        recommendation: feedbackForm.recommendation,
        finalDecision: feedbackForm.finalDecision,
        comments: feedbackForm.comments,
      });
      showToast(data.message, "success");
      setFeedbackItem(null);
      dispatch(fetchMyInterviews());
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to submit feedback", "error");
    }
  };

  if (loading) return <Loader text="Loading interviews..." />;

  return (
    <div>
      <h4 className="fw-bold mb-3">
        Scheduled Interviews &amp; Evaluations ({interviews.length})
      </h4>

      {interviews.length === 0 ? (
        <EmptyState
          title="No interviews scheduled yet"
          description="Open a job's applicant list to schedule interviews with shortlisted candidates."
        />
      ) : (
        <div className="d-flex flex-column gap-3">
          {interviews.map((iv) => (
            <div key={iv._id} className="card border-0 shadow-sm">
              <div className="card-body d-flex flex-wrap justify-content-between align-items-center gap-3">
                <div>
                  <div className="d-flex align-items-center gap-2 mb-1">
                    <h6 className="fw-bold mb-0">
                      {iv.candidateId?.name} &mdash; {iv.jobId?.title}
                    </h6>
                    <StatusBadge status={iv.status} />
                  </div>
                  <div className="text-muted small">
                    {iv.roundTitle} (Round {iv.round}) &bull; Interviewer:{" "}
                    {iv.interviewerName}
                  </div>
                  <div className="text-muted small d-flex flex-wrap gap-3 mt-1">
                    <span className="d-flex align-items-center gap-1">
                      <Calendar size={13} /> {new Date(iv.date).toDateString()}
                    </span>
                    <span className="d-flex align-items-center gap-1">
                      <Clock size={13} /> {iv.time}
                    </span>
                    <span>
                      {iv.interviewType}: {iv.meetingLink}
                    </span>
                  </div>
                </div>

                <div className="d-flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={() => openFeedbackModal(iv)}
                  >
                    <Award size={14} className="me-1" /> Evaluate / Feedback
                  </button>
                  {iv.status !== "Cancelled" && iv.status !== "Completed" && (
                    <>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary"
                        onClick={() => openReschedule(iv)}
                      >
                        <Edit size={14} className="me-1" /> Reschedule
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleCancelInterview(iv._id)}
                      >
                        <XCircle size={14} className="me-1" /> Cancel
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleItem && (
        <div
          className="modal d-block"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <form
              onSubmit={handleRescheduleSubmit}
              className="modal-content border-0 shadow"
            >
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Reschedule Interview</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setRescheduleItem(null)}
                ></button>
              </div>
              <div className="modal-body row g-3">
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">New Date</label>
                  <input
                    type="date"
                    className="form-control"
                    required
                    value={rescheduleForm.date}
                    onChange={(e) =>
                      setRescheduleForm({ ...rescheduleForm, date: e.target.value })
                    }
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">New Time</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={rescheduleForm.time}
                    onChange={(e) =>
                      setRescheduleForm({ ...rescheduleForm, time: e.target.value })
                    }
                  />
                </div>
                <div className="col-12">
                  <label className="form-label small fw-semibold">
                    Meeting Link / Location
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={rescheduleForm.meetingLink}
                    onChange={(e) =>
                      setRescheduleForm({
                        ...rescheduleForm,
                        meetingLink: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => setRescheduleItem(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Save Reschedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Evaluation Scorecard Modal */}
      {feedbackItem && (
        <div
          className="modal d-block"
          style={{ backgroundColor: "rgba(0,0,0,0.5)", overflowY: "auto" }}
        >
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <form
              onSubmit={handleFeedbackSubmit}
              className="modal-content border-0 shadow"
            >
              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  Interview Evaluation &mdash; {feedbackItem.candidateId?.name}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setFeedbackItem(null)}
                ></button>
              </div>
              <div className="modal-body">
                {historyList.length > 0 && (
                  <div className="mb-3">
                    <h6 className="fw-bold small">Previous Round Feedback History</h6>
                    {historyList.map((fb) => (
                      <div key={fb._id} className="p-2 bg-light rounded border small mb-2">
                        <strong>
                          {fb.interviewId?.roundTitle || "Round"} ({fb.evaluatorName}):
                        </strong>{" "}
                        {fb.totalScore}/100 &bull; {fb.recommendation} &bull; Decision:{" "}
                        {fb.finalDecision}
                        <div className="text-muted">{fb.comments}</div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">
                      Evaluator Name
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={feedbackForm.evaluatorName}
                      onChange={(e) =>
                        setFeedbackForm({
                          ...feedbackForm,
                          evaluatorName: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="col-md-6 d-flex align-items-end">
                    <div className="alert alert-primary py-2 px-3 mb-0 w-100 d-flex justify-content-between align-items-center">
                      <span className="small fw-semibold">Total Score</span>
                      <span className="fw-bold fs-5">{totalScore} / 100</span>
                    </div>
                  </div>

                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">
                      Technical Knowledge (0-30)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="30"
                      className="form-control"
                      value={feedbackForm.technicalKnowledge}
                      onChange={(e) =>
                        setFeedbackForm({
                          ...feedbackForm,
                          technicalKnowledge: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">
                      Problem Solving (0-25)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="25"
                      className="form-control"
                      value={feedbackForm.problemSolving}
                      onChange={(e) =>
                        setFeedbackForm({
                          ...feedbackForm,
                          problemSolving: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">
                      Communication (0-20)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="20"
                      className="form-control"
                      value={feedbackForm.communication}
                      onChange={(e) =>
                        setFeedbackForm({
                          ...feedbackForm,
                          communication: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">
                      Practical Skills (0-15)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="15"
                      className="form-control"
                      value={feedbackForm.practicalSkills}
                      onChange={(e) =>
                        setFeedbackForm({
                          ...feedbackForm,
                          practicalSkills: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">
                      Confidence &amp; Approach (0-10)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="10"
                      className="form-control"
                      value={feedbackForm.confidenceApproach}
                      onChange={(e) =>
                        setFeedbackForm({
                          ...feedbackForm,
                          confidenceApproach: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">
                      Recommendation
                    </label>
                    <select
                      className="form-select"
                      value={feedbackForm.recommendation}
                      onChange={(e) =>
                        setFeedbackForm({
                          ...feedbackForm,
                          recommendation: e.target.value,
                        })
                      }
                    >
                      <option value="Strong Hire">Strong Hire</option>
                      <option value="Hire">Hire</option>
                      <option value="Hold">Hold</option>
                      <option value="No Hire">No Hire</option>
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">
                      Final Hiring Decision
                    </label>
                    <select
                      className="form-select"
                      value={feedbackForm.finalDecision}
                      onChange={(e) =>
                        setFeedbackForm({
                          ...feedbackForm,
                          finalDecision: e.target.value,
                        })
                      }
                    >
                      <option value="Pending">Pending</option>
                      <option value="Proceed to Next Round">
                        Proceed to Next Round
                      </option>
                      <option value="Selected">Selected (Offer)</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  </div>

                  <div className="col-12">
                    <label className="form-label small fw-semibold">
                      Evaluation Comments &amp; Remarks
                    </label>
                    <textarea
                      rows="3"
                      className="form-control"
                      required
                      value={feedbackForm.comments}
                      onChange={(e) =>
                        setFeedbackForm({ ...feedbackForm, comments: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => setFeedbackItem(null)}
                >
                  Close
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Submit Evaluation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecruiterInterviewsPage;
