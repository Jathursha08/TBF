import { formatCostOptional, formatDateLK } from '../utils/localization'

const TripCard = ({ trip, onRequest, onViewProfile, isOwner, onDelete, onClose, requestSent }) => {
  const statusClass = trip.status === 'Open' ? 'status-open' : 'status-closed'

  return (
    <div className="glass-card p-5 fade-in flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="material-symbols-outlined text-primary text-2xl flex-shrink-0">route</span>
          <div className="min-w-0">
            <p className="font-bold text-on-surface text-base leading-tight truncate">
              {trip.from} → {trip.to}
            </p>
            <p className="text-xs text-outline mt-0.5">{formatDateLK(trip.travelDate)}</p>
          </div>
        </div>
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${statusClass}`}>
          {trip.status || 'Open'}
        </span>
      </div>

      {/* Buddy (host) — visible for Find Buddy */}
      <div className="flex items-center gap-3 bg-surface-container/60 rounded-xl p-3">
        <img
          src={trip.ownerProfilePicture || 'https://ui-avatars.com/api/?name=Buddy&background=E8F0FE&color=1A73E8'}
          alt={trip.ownerName || 'Buddy'}
          className="w-14 h-14 rounded-full object-cover border-2 border-primary/20 flex-shrink-0"
        />
        <div className="min-w-0">
          <p className="text-xs font-medium text-outline uppercase tracking-wide">Travel buddy</p>
          <p className="text-base font-bold text-on-surface truncate">{trip.ownerName || 'Buddy'}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 bg-surface-container/60 rounded-xl p-3">
        <div className="flex flex-col items-center gap-0.5">
          <span className="material-symbols-outlined text-outline text-base">directions_car</span>
          <p className="text-xs font-medium text-on-surface">{trip.vehicleType}</p>
          <p className="text-xs text-outline">Vehicle</p>
        </div>
        <div className="flex flex-col items-center gap-0.5">
          <span className="material-symbols-outlined text-outline text-base">payments</span>
          <p className="text-xs font-medium text-on-surface">{formatCostOptional(trip.costPerPerson)}</p>
          <p className="text-xs text-outline">Per person</p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2 pt-1">
        {isOwner ? (
          <>
            {trip.status === 'Open' && (
              <button
                onClick={() => onClose(trip._id)}
                className="btn-secondary flex-1 text-xs py-2 px-3"
              >
                <span className="material-symbols-outlined text-sm">lock</span>
                Close Trip
              </button>
            )}
            <button
              onClick={() => onDelete(trip._id)}
              className="flex-1 flex items-center justify-center gap-1 text-xs font-semibold py-2 px-3
                text-error border border-error/30 rounded-xl bg-error/5 hover:bg-error/10 transition-colors"
            >
              <span className="material-symbols-outlined text-sm">delete</span>
              Delete
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => onRequest(trip._id)}
              disabled={requestSent || trip.status !== 'Open'}
              className="btn-primary flex-1 text-xs py-2"
            >
              <span className="material-symbols-outlined text-sm">
                {requestSent ? 'check_circle' : 'person_add'}
              </span>
              {requestSent ? 'Request Sent' : 'Find Buddy'}
            </button>
            <button
              onClick={() => onViewProfile?.(trip.ownerId)}
              className="btn-secondary text-xs py-2 px-3"
            >
              <span className="material-symbols-outlined text-sm">badge</span>
              View Profile
            </button>
          </>
        )}
      </div>
    </div>
  )
}

export default TripCard
