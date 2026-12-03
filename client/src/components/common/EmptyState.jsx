import { Inbox } from "lucide-react";

const EmptyState = ({ title = "No records found", description = "", action = null }) => (
  <div className="text-center py-5 px-3 bg-white rounded-3 border">
    <div className="text-muted mb-2">
      <Inbox size={38} />
    </div>
    <h6 className="fw-semibold mb-1">{title}</h6>
    {description && <p className="text-muted small mb-3">{description}</p>}
    {action}
  </div>
);

export default EmptyState;
