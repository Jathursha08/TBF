// Sri Lankan Rupee formatter
export const formatLKR = (amount) => {
  if (amount == null) return 'LKR 0.00'
  return new Intl.NumberFormat('en-LK', {
    style: 'currency',
    currency: 'LKR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

/** Cost per person when omitted on the trip (optional field). */
export const formatCostOptional = (amount) => {
  if (amount == null || amount === '' || Number.isNaN(Number(amount))) return '—'
  return formatLKR(Number(amount))
}

// Sri Lankan date format: DD/MM/YYYY
export const formatDateLK = (dateStr) => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  if (isNaN(d)) return dateStr // return raw if can't parse
  return d.toLocaleDateString('en-LK', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

// Sri Lankan phone number format: 07X XXX XXXX
export const formatPhoneLK = (phone) => {
  if (!phone) return ''
  const digits = phone.replace(/\D/g, '')
  if (digits.length === 10) {
    return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`
  }
  return phone
}

// Validate Sri Lankan phone (07X or +947X)
export const isValidSLPhone = (phone) => {
  return /^(07[0-9]{8}|\+947[0-9]{8})$/.test(phone.replace(/\s/g, ''))
}

// Common SL university cities for autocomplete
export const SL_CITIES = [
  'Colombo', 'Kandy', 'Galle', 'Jaffna', 'Negombo',
  'Kurunegala', 'Ratnapura', 'Badulla', 'Matara', 'Anuradhapura',
  'Polonnaruwa', 'Trincomalee', 'Batticaloa', 'Vavuniya', 'Ampara',
  'Peradeniya', 'Moratuwa', 'Kelaniya', 'Sabaragamuwa', 'Ruhuna',
]

// Vehicle types relevant in Sri Lanka
export const VEHICLE_TYPES = [
  'Car', 'Van', 'Lorry', 'Bus', 'Tuk Tuk', 'Motorbike', 'Other'
]
