export default function LoadingSpinner({ fullPage = false }) {
  const spinner = (
    <div className="spinner-container">
      <div className="spinner">
        <div className="spinner-inner"></div>
      </div>
      <p className="spinner-text">Loading...</p>
    </div>
  );

  if (fullPage) {
    return <div className="full-page-loader">{spinner}</div>;
  }

  return spinner;
}