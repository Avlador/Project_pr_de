const NOTICE_ICONS = {
  info: "ℹ️",
  warning: "⚠️",
  error: "⛔",
};

export default function NoticeBanner({ notice, onClose }) {
  if (!notice) {
    return null;
  }

  const icon = NOTICE_ICONS[notice.type] || "ℹ️";

  return (
    <div className={`notice notice-${notice.type}`} role="alert">
      <div className="notice-body">
        <span style={{ marginRight: 8 }}>{icon}</span>
        <strong>{notice.title}: </strong>
        <span>{notice.message}</span>
      </div>
      <button type="button" className="btn" onClick={onClose}>
        Закрыть
      </button>
    </div>
  );
}