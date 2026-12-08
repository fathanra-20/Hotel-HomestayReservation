export default function Toast({ message, tone = 'success' }) {
  if (!message) return null

  return (
    <div className={`fixed bottom-6 right-6 z-50 rounded-2xl px-[18px] py-[12px] text-[13px] font-bold leading-[19.5px] text-white shadow-lg ${tone === 'error' ? 'bg-danger' : 'bg-brand'}`}>
      {message}
    </div>
  )
}
