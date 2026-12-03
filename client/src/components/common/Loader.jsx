const Loader = ({ text = "Loading..." }) => (
  <div className="d-flex flex-column align-items-center justify-content-center py-5 text-muted">
    <div className="spinner-border text-primary mb-2" role="status">
      <span className="visually-hidden">{text}</span>
    </div>
    <small>{text}</small>
  </div>
);

export default Loader;
