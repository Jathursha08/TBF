import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createTrip } from '../api/tripsApi'
import MainLayout from '../layouts/MainLayout'
import FormInput from '../components/FormInput'
import Alert from '../components/Alert'
import { SL_CITIES, VEHICLE_TYPES, formatLKR } from '../utils/localization'

const PostTripPage = () => {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    from: '',
    to: '',
    travelDate: '',
    vehicleType: '',
    seatsAvailable: '',
    costPerPerson: '',
    seatsBooked: '0',
    totalPaymentAmount: '',
  })
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.from || !form.to || !form.travelDate || !form.vehicleType) {
      return setError('Please fill in all required fields.')
    }
    if (form.from.trim().toLowerCase() === form.to.trim().toLowerCase()) {
      return setError('From and To destinations cannot be the same.')
    }

    const seatsNum =
      form.seatsAvailable === '' || form.seatsAvailable == null
        ? null
        : Number(form.seatsAvailable)
    if (form.seatsAvailable !== '' && form.seatsAvailable != null) {
      if (Number.isNaN(seatsNum) || seatsNum < 1 || seatsNum > 50) {
        return setError('If you add seats offered, use a number from 1 to 50.')
      }
    }

    const costNum =
      form.costPerPerson === '' || form.costPerPerson == null
        ? null
        : Number(form.costPerPerson)
    if (form.costPerPerson !== '' && form.costPerPerson != null) {
      if (Number.isNaN(costNum) || costNum < 0) {
        return setError('If you add a cost, it cannot be negative.')
      }
    }

    const cap = seatsNum != null && !Number.isNaN(seatsNum) ? seatsNum : 0
    const booked =
      cap < 1 ? 0 : Number(form.seatsBooked) || 0
    if (booked < 0 || booked > cap) {
      return setError('Booked seats must be between 0 and seats offered.')
    }
    if (booked > 0 && Number(form.totalPaymentAmount) < 0) {
      return setError('Total payment amount cannot be negative.')
    }

    setLoading(true)
    try {
      const payload = {
        from: form.from.trim(),
        to: form.to.trim(),
        travelDate: form.travelDate,
        vehicleType: form.vehicleType,
        seatsBooked: booked,
        totalPaymentAmount: booked > 0 ? Number(form.totalPaymentAmount || 0) : 0,
      }
      if (seatsNum != null && !Number.isNaN(seatsNum)) payload.seatsAvailable = seatsNum
      if (costNum != null && !Number.isNaN(costNum)) payload.costPerPerson = costNum

      await createTrip(payload)
      navigate('/dashboard', { state: { tripPosted: true } })
    } catch (err) {
      const msg = err.response?.data || 'Could not post trip. Please try again.'
      setError(typeof msg === 'string' ? msg : 'Could not post trip.')
    } finally {
      setLoading(false)
    }
  }

  // Today's date in YYYY-MM-DD for min date
  const today = new Date().toISOString().split('T')[0]

  return (
    <MainLayout>
      <div className="max-w-2xl mx-auto fade-in">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface">Post a Trip</h1>
          <p className="text-on-surface-variant text-sm mt-1">
            Share your journey — let other students request to join
          </p>
        </div>

        <div className="glass-card p-6 sm:p-8">
          {error && <Alert type="error" message={error} onClose={() => setError('')} className="mb-4" />}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">

            {/* Route */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold text-on-surface mb-1.5 block">
                  From <span className="text-error">*</span>
                </label>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-3 text-outline text-xl pointer-events-none">trip_origin</span>
                  <input
                    name="from"
                    value={form.from}
                    onChange={handleChange}
                    placeholder="Departure city"
                    list="from-list"
                    className="input-field pl-10"
                    required
                  />
                  <datalist id="from-list">
                    {SL_CITIES.map((c) => <option key={c} value={c} />)}
                  </datalist>
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-on-surface mb-1.5 block">
                  To <span className="text-error">*</span>
                </label>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-3 text-outline text-xl pointer-events-none">place</span>
                  <input
                    name="to"
                    value={form.to}
                    onChange={handleChange}
                    placeholder="Destination city"
                    list="to-list"
                    className="input-field pl-10"
                    required
                  />
                  <datalist id="to-list">
                    {SL_CITIES.map((c) => <option key={c} value={c} />)}
                  </datalist>
                </div>
              </div>
            </div>

            {/* Date */}
            <FormInput
              label="Travel Date"
              type="date"
              name="travelDate"
              value={form.travelDate}
              onChange={handleChange}
              icon="calendar_today"
              required
              min={today}
            />

            {/* Vehicle type */}
            <div>
              <label className="text-sm font-semibold text-on-surface mb-1.5 block">
                Vehicle Type <span className="text-error">*</span>
              </label>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3 text-outline text-xl pointer-events-none">directions_car</span>
                <select
                  name="vehicleType"
                  value={form.vehicleType}
                  onChange={handleChange}
                  className="input-field pl-10"
                  required
                >
                  <option value="">Select vehicle type</option>
                  {VEHICLE_TYPES.map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
            </div>

            {/* Seats & cost (optional — add if you want to share capacity / fare) */}
            <p className="text-xs text-on-surface-variant -mt-1">
              Seats and cost are optional. Add them if you want to show capacity or fare; buddies can still message you either way.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormInput
                label="Seats you're offering (optional)"
                type="number"
                name="seatsAvailable"
                value={form.seatsAvailable}
                onChange={handleChange}
                placeholder="Leave blank if unsure"
                icon="event_seat"
                min="1"
                max="50"
              />
              <div>
                <label className="text-sm font-semibold text-on-surface mb-1.5 block">
                  Cost per person (LKR) <span className="text-outline font-normal text-xs">optional</span>
                </label>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-3 text-outline text-xl pointer-events-none">payments</span>
                  <input
                    type="number"
                    name="costPerPerson"
                    value={form.costPerPerson}
                    onChange={handleChange}
                    placeholder="Leave blank to decide later"
                    className="input-field pl-10"
                    min="0"
                  />
                </div>
                {form.costPerPerson !== '' && form.costPerPerson != null && !Number.isNaN(Number(form.costPerPerson)) && (
                  <p className="text-xs text-primary font-medium mt-1 ml-1">
                    = {formatLKR(Number(form.costPerPerson))} per person
                  </p>
                )}
              </div>
            </div>

            {/* Booking and payment only when you have offered at least one seat */}
            {Number(form.seatsAvailable) >= 1 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormInput
                  label="Seats booked (optional)"
                  type="number"
                  name="seatsBooked"
                  value={form.seatsBooked}
                  onChange={handleChange}
                  placeholder="0"
                  icon="airline_seat_recline_normal"
                  min="0"
                  max={form.seatsAvailable || '50'}
                />
                {Number(form.seatsBooked) > 0 && (
                  <FormInput
                    label="Total Payment Amount (LKR)"
                    type="number"
                    name="totalPaymentAmount"
                    value={form.totalPaymentAmount}
                    onChange={handleChange}
                    placeholder="e.g. 2000"
                    icon="payments"
                    min="0"
                    required
                  />
                )}
              </div>
            )}

            {/* Preview */}
            {form.from && form.to && (
              <div className="bg-primary-fixed/40 rounded-xl p-4 flex items-center gap-3">
                <span className="material-symbols-outlined text-primary text-2xl">route</span>
                <div>
                  <p className="font-bold text-on-surface">{form.from} → {form.to}</p>
                  {form.travelDate && (
                    <p className="text-xs text-outline">
                      {new Date(form.travelDate).toLocaleDateString('en-LK', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                  )}
                </div>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary justify-center py-3 mt-1">
              {loading
                ? <><span className="material-symbols-outlined text-base animate-spin">progress_activity</span> Posting trip...</>
                : <><span className="material-symbols-outlined text-base">publish</span> Post Trip</>
              }
            </button>
          </form>
        </div>
      </div>
    </MainLayout>
  )
}

export default PostTripPage
