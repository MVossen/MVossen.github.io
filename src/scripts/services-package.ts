/**
 * Gamified service package builder: drag-and-drop (desktop) / tap toggle (mobile).
 */

const BOOKING_HREF = 'https://calendly.com/rewardslogic/30min'
const MAX_SLOTS = 8
const MOBILE_QUERY = '(max-width: 767px)'

type Slots = (string | null)[]

function isMobileLayout(): boolean {
  return window.matchMedia(MOBILE_QUERY).matches
}

function getCardEl(id: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(
    `#services-package [data-package-card][data-id="${id}"]`,
  )
}

/** Visible title on the service card (text before the description <span>), else data-name, else id */
function getDisplayTitleForServiceId(id: string): string {
  const el = getCardEl(id)
  if (!el) return id
  for (const node of el.childNodes) {
    if (node.nodeType === Node.TEXT_NODE) {
      const t = node.textContent?.replace(/\s+/g, ' ').trim()
      if (t) return t
    }
    if (node.nodeType === Node.ELEMENT_NODE) break
  }
  const named = el.dataset.name?.trim()
  if (named) return named
  return id
}

function countFilled(slots: Slots): number {
  return slots.filter(Boolean).length
}

function updateCTA(
  cta: HTMLAnchorElement,
  filled: number,
): void {
  const active = filled > 0
  cta.setAttribute('aria-disabled', active ? 'false' : 'true')
  if (active) {
    cta.href = BOOKING_HREF
    cta.target = '_blank'
    cta.rel = 'noopener noreferrer'
    cta.classList.remove('text-neutral-500', 'pointer-events-none', 'cursor-default')
    cta.classList.add('text-[#00E5CC]', 'cursor-pointer', 'hover:underline')
  } else {
    cta.removeAttribute('href')
    cta.removeAttribute('target')
    cta.removeAttribute('rel')
    cta.classList.add('text-neutral-500', 'pointer-events-none', 'cursor-default')
    cta.classList.remove('text-[#00E5CC]', 'cursor-pointer', 'hover:underline')
  }
}

function updateCountEl(el: HTMLElement, filled: number): void {
  el.textContent = `${filled} of ${MAX_SLOTS} slots filled`
}

function setPlacedClasses(slots: Slots): void {
  const activeIds = new Set(slots.filter((s): s is string => Boolean(s)))
  const mobile = isMobileLayout()
  document.querySelectorAll<HTMLElement>('#services-package [data-package-card]').forEach((card) => {
    const id = card.dataset.id
    if (!id) return
    if (activeIds.has(id)) {
      card.dataset.placed = 'true'
      card.classList.add('opacity-[0.45]')
      card.classList.toggle('cursor-not-allowed', !mobile)
      card.classList.toggle('pointer-events-none', !mobile)
      card.setAttribute('draggable', 'false')
    } else {
      delete card.dataset.placed
      card.classList.remove('opacity-[0.45]', 'cursor-not-allowed', 'pointer-events-none')
      if (!mobile) card.setAttribute('draggable', 'true')
    }
  })
}

function clearSlotDragHighlight(slotEl: HTMLElement): void {
  slotEl.classList.remove('border-[#00E5CC]', 'bg-[rgba(0,229,204,0.06)]')
}

function renderSlots(
  grid: HTMLElement,
  slots: Slots,
  onRemove: (slotIndex: number) => void,
): void {
  const slotEls = grid.querySelectorAll<HTMLElement>('[data-slot]')
  slotEls.forEach((slotEl) => {
    clearSlotDragHighlight(slotEl)
    const i = Number(slotEl.dataset.slot)
    if (!Number.isInteger(i) || i < 0 || i >= MAX_SLOTS) return

    const id = slots[i]
    if (!id) {
      slotEl.classList.remove(
        'items-start',
        'justify-start',
        'flex-col',
        'gap-1',
        'border-solid',
        'bg-slate-900/50',
        'p-2',
        'pt-2',
        'pb-2',
        'px-2',
      )
      slotEl.classList.add('items-center', 'justify-center', 'border-dashed', 'border-slate-600')
      slotEl.innerHTML =
        '<span class="empty-hint text-[11px] text-neutral-500 text-center px-2">Drop a service here</span>'
      slotEl.dataset.filled = 'false'
      return
    }
    const name = getDisplayTitleForServiceId(id)
    slotEl.classList.remove('items-center', 'justify-center', 'border-dashed')
    slotEl.classList.add(
      'items-start',
      'justify-start',
      'flex-col',
      'gap-1',
      'border-solid',
      'border-slate-600',
      'bg-slate-900/50',
      'p-2',
    )
    slotEl.dataset.filled = 'true'
    slotEl.innerHTML = `
      <span class="slot-label text-xs font-medium text-neutral-100 leading-snug">${escapeHtml(name)}</span>
      <button type="button" class="remove-btn text-[10px] text-neutral-500 hover:text-neutral-300 mt-auto self-end bg-transparent border-0 cursor-pointer p-0" data-slot="${i}">remove</button>
    `
    slotEl.querySelector('.remove-btn')?.addEventListener('click', (e) => {
      e.preventDefault()
      e.stopPropagation()
      onRemove(i)
    })
  })
}

function escapeHtml(s: string): string {
  const div = document.createElement('div')
  div.textContent = s
  return div.innerHTML
}

function renderMobileSummary(
  container: HTMLElement,
  slots: Slots,
  onRemoveId: (id: string) => void,
): void {
  const ids = slots.filter((s): s is string => Boolean(s))
  if (ids.length === 0) {
    container.innerHTML =
      '<p class="text-sm text-neutral-500">Tap services above to add them to your shortlist (up to 8).</p>'
    return
  }
  container.innerHTML = `
    <ul class="space-y-2">
      ${ids
        .map(
          (id) => `
        <li class="flex items-start justify-between gap-3 text-sm text-neutral-200 border border-slate-700 rounded-lg px-3 py-2 bg-slate-900/50">
          <span>${escapeHtml(getDisplayTitleForServiceId(id))}</span>
          <button type="button" class="text-neutral-500 hover:text-cyan-400 text-xs shrink-0" data-remove-id="${escapeHtml(id)}">remove</button>
        </li>`,
        )
        .join('')}
    </ul>
  `
  container.querySelectorAll<HTMLButtonElement>('[data-remove-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const rid = btn.dataset.removeId
      if (rid) onRemoveId(rid)
    })
  })
}

export function initializeServicesPackage(): void {
  const root = document.getElementById('services-package')
  if (!root) return
  if (root.dataset.servicesPackageBound === '1') return
  root.dataset.servicesPackageBound = '1'

  const grid = root.querySelector<HTMLElement>('#package-drop-grid')
  const mobileSummary = root.querySelector<HTMLElement>('#package-mobile-summary')
  const cta = root.querySelector<HTMLAnchorElement>('#services-cta-link')
  const countEl = root.querySelector<HTMLElement>('#package-card-count')

  if (!grid || !mobileSummary || !cta || !countEl) return

  let slots: Slots = Array(MAX_SLOTS).fill(null)
  let dragging: HTMLElement | null = null

  const sync = (): void => {
    const filled = countFilled(slots)
    updateCountEl(countEl, filled)
    updateCTA(cta, filled)
    setPlacedClasses(slots)

    renderSlots(grid, slots, (slotIndex) => {
      slots[slotIndex] = null
      sync()
    })
    renderMobileSummary(mobileSummary, slots, removeById)

    document.querySelectorAll<HTMLElement>('#services-package [data-package-card]').forEach((card) => {
      if (isMobileLayout()) {
        card.setAttribute('draggable', 'false')
      } else if (card.dataset.placed !== 'true') {
        card.setAttribute('draggable', 'true')
      }
    })
  }

  function removeById(id: string): void {
    slots = slots.map((s) => (s === id ? null : s))
    sync()
  }

  function firstEmptySlot(): number {
    return slots.findIndex((s) => s === null)
  }

  function addIdToFirstSlot(id: string): boolean {
    if (slots.includes(id)) return false
    const idx = firstEmptySlot()
    if (idx === -1) return false
    slots[idx] = id
    return true
  }

  function removeIdFromSlots(id: string): void {
    slots = slots.map((s) => (s === id ? null : s))
  }

  root.querySelectorAll<HTMLElement>('[data-package-card]').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (!isMobileLayout()) return
      e.preventDefault()
      const id = card.dataset.id
      if (!id) return
      if (slots.includes(id)) {
        removeIdFromSlots(id)
      } else {
        if (countFilled(slots) >= MAX_SLOTS) return
        addIdToFirstSlot(id)
      }
      sync()
    })
  })

  root.querySelectorAll<HTMLElement>('[data-package-card]').forEach((card) => {
    card.addEventListener('dragstart', (e) => {
      if (isMobileLayout() || card.dataset.placed === 'true') {
        e.preventDefault()
        return
      }
      dragging = card
      const id = card.dataset.id?.trim() ?? ''
      card.classList.add('opacity-50')
      e.dataTransfer?.setData('text/plain', id)
      e.dataTransfer!.effectAllowed = 'copy'
    })
    card.addEventListener('dragend', () => {
      card.classList.remove('opacity-50')
      dragging = null
      grid.querySelectorAll<HTMLElement>('[data-slot]').forEach(clearSlotDragHighlight)
    })
  })

  grid.addEventListener('dragover', (e) => {
    e.preventDefault()
    const slotEl = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-slot]')
    grid.querySelectorAll<HTMLElement>('[data-slot]').forEach((el) => {
      if (el !== slotEl) clearSlotDragHighlight(el)
    })
    if (!slotEl || !grid.contains(slotEl)) {
      e.dataTransfer!.dropEffect = 'none'
      return
    }
    if (slotEl.dataset.filled === 'true') {
      e.dataTransfer!.dropEffect = 'none'
      return
    }
    e.dataTransfer!.dropEffect = 'copy'
    slotEl.classList.add('border-[#00E5CC]', 'bg-[rgba(0,229,204,0.06)]')
  })

  grid.addEventListener('dragleave', (e) => {
    const slotEl = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-slot]')
    if (!slotEl || !grid.contains(slotEl)) return
    const related = e.relatedTarget as Node | null
    if (related && slotEl.contains(related)) return
    clearSlotDragHighlight(slotEl)
  })

  grid.addEventListener('drop', (e) => {
    e.preventDefault()
    const slotEl = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-slot]')
    if (!slotEl || !grid.contains(slotEl)) return
    clearSlotDragHighlight(slotEl)

    const idx = Number(slotEl.dataset.slot)
    if (!Number.isInteger(idx) || idx < 0 || idx >= MAX_SLOTS) return
    if (slots[idx] !== null) return

    const id =
      dragging?.dataset?.id?.trim() ||
      e.dataTransfer?.getData('text/plain')?.trim() ||
      ''
    if (!id || slots.includes(id)) return

    slots[idx] = id
    sync()
  })

  const mq = window.matchMedia(MOBILE_QUERY)
  mq.addEventListener('change', () => sync())

  sync()
}
