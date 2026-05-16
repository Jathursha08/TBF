const LoadingSpinner = ({ size = 'md', text = '' }) => {
  const sizes = { sm: 'w-4 h-4', md: 'w-7 h-7', lg: 'w-10 h-10' }
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-6">
      <div className={`${sizes[size]} border-2 border-primary-fixed border-t-primary rounded-full animate-spin`} />
      {text && <p className="text-sm text-outline">{text}</p>}
    </div>
  )
}

export default LoadingSpinner
