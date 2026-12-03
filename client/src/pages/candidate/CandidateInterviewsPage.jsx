import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Calendar, Clock, Video, MapPin } from "lucide-react";
import { fetchMyInterviews } from "../../features/interviews/interviewSlice";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";
import StatusBadge from "../../components/common/StatusBadge";

const CandidateInterviewsPage = () => {
  const dispatch = useDispatch();
  const { interviews, loading } = useSelector((state) => state.interviews);

  useEffect(() => {
    dispatch(fetchMyInterviews());
  }, [dispatch]);

  if (loading) return <Loader text="Loading interviews..." />;

  return (
    <div>
      <h4 className="fw-bold mb-3">My Interviews ({interviews.length})</h4>

      {interviews.length === 0 ? (
        <EmptyState
          title="No interviews scheduled yet"
          description="When a recruiter schedules an interview for your application, details will appear here."
        />
      ) : (
        <div className="d-flex flex-column gap-3">
          {interviews.map((iv) => (
            <div key={iv._id} className="card border-0 shadow-sm">
              <div className="card-body">
                <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                  <div>
                    <h6 className="fw-bold mb-0">
                      {iv.jobId?.title} &mdash; {iv.roundTitle} (Round {iv.round})
                    </h6>
                    <small className="text-muted">
                      {iv.jobId?.companyId?.name} &bull; Interviewer: {iv.interviewerName}
                    </small>
                  </div>
                  <StatusBadge status={iv.status} />
                </div>

                <div className="d-flex flex-wrap gap-3 small text-muted mt-2">
                  <span className="d-flex align-items-center gap-1">
                    <Calendar size={14} /> {new Date(iv.date).toDateString()}
                  </span>
                  <span className="d-flex align-items-center gap-1">
                    <Clock size={14} /> {iv.time}
                  </span>
                  <span className="d-flex align-items-center gap-1">
                    {iv.interviewType === "Online" ? (
                      <Video size={14} />
                    ) : (
                      <MapPin size={14} />
                    )}
                    {iv.interviewType}: {iv.meetingLink}
                  </span>
                </div>

                {iv.notes && (
                  <div className="mt-2 small bg-light p-2 rounded">
                    <strong>Instructions:</strong> {iv.notes}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CandidateInterviewsPage;
