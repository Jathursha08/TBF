const Alert = ({ type = 'info', message, onClose }) => {
  if (!message) return null

  const styles = {
    success: 'bg-green-50 border-green-200 text-green-800',
    error:   'bg-error-container border-error/20 text-on-error-container',
    info:    'bg-secondary-container border-outline-variant text-on-secondary-fixed',
    warning: 'bg-tertiary-fixed border-tertiary/20 text-on-tertiary-fixed',
  }

  const icons = {
    success: 'check_circle',
    error:   'error',
    info:    'info',
    warning: 'warning',
  }

  return (
    <div className={`flex items-start gap-2 px-4 py-3 rounded-xl border text-sm font-medium ${styles[type]}`}>
      <span className="material-symbols-outlined text-base flex-shrink-0 mt-0.5">{icons[type]}</span>
      <span className="flex-1">{message}</span>
      {onClose && (
        <button onClick={onClose} className="flex-shrink-0 opacity-60 hover:opacity-100">
          <span className="material-symbols-outlined text-base">close</span>
        </button>
      )}
    </div>
  )
}

export default Alert
