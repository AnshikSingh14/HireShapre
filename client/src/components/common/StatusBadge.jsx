const STATUS_COLORS = {
  Applied: "secondary",
  "Under Review": "info",
  Shortlisted: "primary",
  "Interview Scheduled": "warning",
  Selected: "success",
  Rejected: "danger",
  active: "success",
  closed: "secondary",
  approved: "success",
  pending: "warning",
  rejected: "danger",
  suspended: "danger",
  deactivated: "secondary",
  Scheduled: "primary",
  Rescheduled: "warning",
  Completed: "success",
  Cancelled: "danger",
  reviewed: "success",
  dismissed: "secondary",
};

const StatusBadge = ({ status }) => {
  const color = STATUS_COLORS[status] || "secondary";
  return (
    <span className={`badge bg-${color} bg-opacity-10 text-${color} border border-${color} border-opacity-25 text-capitalize`}>
      {status}
    </span>
  );
};

export default StatusBadge;
