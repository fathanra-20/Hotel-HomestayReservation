export default function Toast({ message }) {
  if (!message) return null

  return (
    <div className="fixed bottom-6 right-6 z-50 rounded-[16px] bg-brand px-[18px] py-[12px] text-[13px] font-bold leading-[19.5px] text-white shadow-lg">
      {message}
    </div>
  )
}
