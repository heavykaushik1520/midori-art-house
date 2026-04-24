import { useEffect, useState } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical } from 'lucide-react'

function SortableRow({ id, disabled, children }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
    disabled,
  })
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.92 : 1,
    zIndex: isDragging ? 20 : undefined,
  }
  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-stretch gap-3 rounded-xl border border-stone-200/90 bg-white p-3 shadow-sm transition-shadow ${
        isDragging ? 'ring-2 ring-primary-500/35 shadow-md' : ''
      }`}
    >
      <button
        type="button"
        className="flex shrink-0 cursor-grab touch-none items-center justify-center rounded-lg border border-stone-200 bg-stone-50 px-2 text-stone-500 hover:bg-stone-100 active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-40"
        disabled={disabled}
        aria-label="Drag to change position"
        {...attributes}
        {...listeners}
      >
        <GripVertical size={20} strokeWidth={2} aria-hidden />
      </button>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}

/**
 * Vertical drag-and-drop list. Calls onPersist with the new full ordered array after a successful drop.
 * Reverts the visual order if onPersist throws.
 */
export default function AdminDraggableOrderList({
  items,
  onPersist,
  disabled = false,
  emptyMessage = 'Nothing to show yet.',
  renderItem,
}) {
  const [local, setLocal] = useState(items)
  const ids = local.map((i) => i.id)

  useEffect(() => {
    setLocal(items)
  }, [items])

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const handleDragEnd = async (event) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = local.findIndex((x) => x.id === active.id)
    const newIndex = local.findIndex((x) => x.id === over.id)
    if (oldIndex < 0 || newIndex < 0) return

    const snapshot = [...local]
    const next = arrayMove(local, oldIndex, newIndex)
    setLocal(next)

    try {
      await onPersist(next)
    } catch {
      setLocal(snapshot)
    }
  }

  if (!local.length) {
    return <p className="rounded-xl border border-dashed border-stone-200 bg-stone-50/80 py-12 text-center text-stone-500">{emptyMessage}</p>
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <ul className="space-y-2.5" role="list">
          {local.map((item, index) => (
            <li key={item.id}>
              <SortableRow id={item.id} disabled={disabled}>
                {renderItem(item, index)}
              </SortableRow>
            </li>
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  )
}
