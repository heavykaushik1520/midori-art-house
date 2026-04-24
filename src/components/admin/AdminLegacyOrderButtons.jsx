import { ChevronDown, ChevronUp } from 'lucide-react'

const AdminLegacyOrderButtons = ({ disabled, onMoveUp, onMoveDown }) => (
  <div className="flex items-center justify-center gap-1 mb-3">
    <button
      type="button"
      disabled={disabled}
      onClick={onMoveUp}
      className="p-1.5 rounded-md border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
      aria-label="Show earlier in catalog"
      title="Earlier in catalog"
    >
      <ChevronUp size={18} />
    </button>
    <button
      type="button"
      disabled={disabled}
      onClick={onMoveDown}
      className="p-1.5 rounded-md border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
      aria-label="Show later in catalog"
      title="Later in catalog"
    >
      <ChevronDown size={18} />
    </button>
  </div>
)

export default AdminLegacyOrderButtons
