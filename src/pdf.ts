import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import type { AppState } from './types'
import { classLabel } from './dgClasses'
import { computeStatuses, movementsOnDate, STATUS_LABEL } from './logic'
import { fmtDate, fmtNumber, fmtVolume } from './format'

// Status colours as RGB tuples, matching the on-screen status palette.
const STATUS_RGB: Record<string, [number, number, number]> = {
  good: [12, 163, 12],
  warning: [200, 133, 0],
  serious: [193, 87, 45],
  critical: [208, 59, 59],
  none: [137, 135, 129],
}

/** Build and trigger download of a one-page daily snapshot PDF. */
export function generateSnapshotPDF(state: AppState, isoDate: string): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()
  const margin = 40
  const statuses = computeStatuses(state)
  const dayMovements = movementsOnDate(state.movements, isoDate)

  // ---- Header ----
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(18)
  doc.setTextColor(11, 11, 11)
  doc.text('Dangerous Goods — Daily Snapshot', margin, 50)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(11)
  doc.setTextColor(82, 81, 78)
  doc.text(state.warehouseName, margin, 68)
  doc.text(fmtDate(isoDate), pageWidth - margin, 68, { align: 'right' })

  doc.setDrawColor(225, 224, 217)
  doc.setLineWidth(1)
  doc.line(margin, 78, pageWidth - margin, 78)

  // ---- Capacity summary table ----
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.setTextColor(11, 11, 11)
  doc.text('Capacity against manifest limits', margin, 100)

  autoTable(doc, {
    startY: 110,
    head: [['Class', 'Division', 'On hand', 'Limit', 'Utilisation', 'Status']],
    body: statuses.map((s) => [
      classLabel(s.cls.id),
      s.cls.name,
      fmtVolume(s.onHand, s.cls.unit),
      s.cls.limit > 0 ? fmtVolume(s.cls.limit, s.cls.unit) : '—',
      s.utilisation === null ? '—' : `${Math.round(s.utilisation * 100)}%`,
      STATUS_LABEL[s.status],
    ]),
    margin: { left: margin, right: margin },
    styles: { fontSize: 9.5, cellPadding: 5, lineColor: [225, 224, 217], lineWidth: 0.5 },
    headStyles: { fillColor: [242, 242, 239], textColor: [82, 81, 78], fontStyle: 'bold' },
    columnStyles: {
      2: { halign: 'right' },
      3: { halign: 'right' },
      4: { halign: 'right' },
    },
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 5) {
        const s = statuses[data.row.index]
        const rgb = STATUS_RGB[s.status]
        data.cell.styles.textColor = rgb
        data.cell.styles.fontStyle = 'bold'
      }
    },
  })

  // ---- Day's movements table ----
  const afterSummary = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable
    .finalY
  let y = afterSummary + 28

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.setTextColor(11, 11, 11)
  doc.text(`Movements logged on this day (${dayMovements.length})`, margin, y)
  y += 10

  if (dayMovements.length > 0) {
    const byId = new Map(state.classes.map((c) => [c.id, c]))
    autoTable(doc, {
      startY: y,
      head: [['Time', 'Class', 'Dir', 'Volume', 'Reference', 'Notes']],
      body: dayMovements.map((m) => {
        const cls = byId.get(m.classId)
        const unit = cls?.unit ?? 'L'
        const t = new Date(m.timestamp).toLocaleTimeString(undefined, {
          hour: '2-digit',
          minute: '2-digit',
        })
        return [
          t,
          classLabel(m.classId),
          m.direction,
          fmtVolume(m.volume, unit),
          m.reference || '—',
          m.notes || '—',
        ]
      }),
      margin: { left: margin, right: margin },
      styles: { fontSize: 9, cellPadding: 4.5, lineColor: [225, 224, 217], lineWidth: 0.5 },
      headStyles: { fillColor: [242, 242, 239], textColor: [82, 81, 78], fontStyle: 'bold' },
      columnStyles: { 3: { halign: 'right' } },
      didParseCell: (data) => {
        if (data.section === 'body' && data.column.index === 2) {
          const dir = dayMovements[data.row.index].direction
          data.cell.styles.textColor = dir === 'IN' ? [12, 163, 12] : [208, 59, 59]
          data.cell.styles.fontStyle = 'bold'
        }
      },
    })
    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY
  } else {
    doc.setFont('helvetica', 'italic')
    doc.setFontSize(10)
    doc.setTextColor(137, 135, 129)
    doc.text('No movements were logged on this day.', margin, y + 16)
    y += 16
  }

  // ---- Net movement footer ----
  const totalIn = dayMovements.filter((m) => m.direction === 'IN').reduce((a, m) => a + m.volume, 0)
  const totalOut = dayMovements
    .filter((m) => m.direction === 'OUT')
    .reduce((a, m) => a + m.volume, 0)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9.5)
  doc.setTextColor(82, 81, 78)
  doc.text(
    `Total received: ${fmtNumber(totalIn)}    |    Total dispatched: ${fmtNumber(totalOut)}`,
    margin,
    y + 24,
  )

  // ---- Page footer (generated stamp) ----
  const stamp = `Generated ${new Date().toLocaleString()}`
  doc.setFontSize(8)
  doc.setTextColor(137, 135, 129)
  doc.text(stamp, margin, doc.internal.pageSize.getHeight() - 24)
  doc.text('DG Warehouse Tracker', pageWidth - margin, doc.internal.pageSize.getHeight() - 24, {
    align: 'right',
  })

  doc.save(`DG-snapshot-${state.warehouseName.replace(/\s+/g, '-')}-${isoDate}.pdf`)
}
