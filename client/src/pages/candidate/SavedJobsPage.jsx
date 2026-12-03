import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchSavedJobs, toggleSavedJob } from "../../features/candidate/candidateSlice";
import { useToast } from "../../context/ToastContext";
import JobCard from "../../components/common/JobCard";
import Loader from "../../components/common/Loader";
import EmptyState from "../../components/common/EmptyState";

const SavedJobsPage = () => {
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const { savedJobs, loading } = useSelector((state) => state.candidate);

  useEffect(() => {
    dispatch(fetchSavedJobs());
  }, [dispatch]);

  const handleRemove = async (jobId) => {
    const res = await dispatch(toggleSavedJob(jobId));
    if (toggleSavedJob.fulfilled.match(res)) {
      showToast(res.payload.message, "info");
    }
  };

  if (loading) return <Loader text="Loading saved jobs..." />;

  return (
    <div>
      <h4 className="fw-bold mb-3">Saved Jobs ({savedJobs.length})</h4>
      {savedJobs.length === 0 ? (
        <EmptyState
          title="No saved jobs"
          description="Save jobs while browsing to review and apply later."
          action={
            <Link to="/jobs" className="btn btn-primary btn-sm">
              Browse Jobs
            </Link>
          }
        />
      ) : (
        <div className="row g-3">
          {savedJobs.map((item) => (
            <div key={item._id} className="col-md-6">
              <JobCard
                job={item.jobId}
                showSave={true}
                isSaved={true}
                onToggleSave={handleRemove}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedJobsPage;
