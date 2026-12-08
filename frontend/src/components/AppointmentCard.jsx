const STATUS_COLOR_MAP = {
  booked: '#2563eb',
  'checked-in': '#0d9488',
  'in-consultation': '#ea580c',
  completed: '#16a34a',
  cancelled: '#6b7280',
};

const formatDateDDMMYYYY = (dateValue) => {
  if (!dateValue) return '';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return String(dateValue);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
};

const AppointmentCard = ({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) => {
  const badgeColor = STATUS_COLOR_MAP[status] || '#6b7280';

  return (
    <div className="appointment-card">
      <div className="appointment-card-header">
        <strong>#{appointmentNo}</strong>
        <span className="pill-badge" style={{ backgroundColor: badgeColor }}>
          {status}
        </span>
      </div>

      <div>
        <div style={{ fontWeight: 600, fontSize: '1.05rem' }}>{doctorName}</div>
        <div style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '0.25rem' }}>
          {formatDateDDMMYYYY(date)} at {timeSlot}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.9rem', textTransform: 'capitalize' }}>{visitType}</span>
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
        </div>
        <div style={{ fontWeight: 700 }}>₹{fee}</div>
      </div>

      {status === 'booked' && (
        <button
          type="button"
          className="btn btn-danger"
          style={{ marginTop: '0.4rem' }}
          onClick={() => onCancel(appointmentNo)}
        >
          Cancel
        </button>
      )}
    </div>
  );
};

export default AppointmentCard;
