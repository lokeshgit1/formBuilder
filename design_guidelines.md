# Design Guidelines: Form Builder & Response Management Application

## Design Approach

**Selected Approach:** Design System (Material Design + Linear-inspired)

**Justification:** Enterprise productivity tool requiring clarity, efficiency, and professional polish. Drawing from Linear's typography and spacing discipline combined with Material Design's robust form patterns.

**Key Principles:**
- Clarity over decoration
- Efficient workflows with minimal friction
- Professional, trustworthy aesthetic
- Scannable data presentation

---

## Typography

**Font Family:** 
- Primary: Inter (via Google Fonts CDN)
- Monospace: JetBrains Mono (for form IDs, data tables)

**Hierarchy:**
- H1: text-3xl font-semibold (Form builder titles, dashboard headers)
- H2: text-2xl font-semibold (Section headers, modal titles)
- H3: text-xl font-medium (Card titles, table headers)
- H4: text-lg font-medium (Form field labels, panel headers)
- Body: text-base font-normal (Form descriptions, table content)
- Small: text-sm (Helper text, metadata, timestamps)
- Tiny: text-xs (Badges, counts, secondary info)

---

## Layout System

**Spacing Units:** Tailwind utilities: 2, 3, 4, 6, 8, 12, 16
- Micro spacing: 2, 3 (icons, badges, tight groups)
- Component spacing: 4, 6 (form fields, cards)
- Section spacing: 8, 12 (between major sections)
- Page margins: 16 (dashboard padding)

**Container Structure:**
- Main dashboard: max-w-7xl mx-auto px-6
- Form builder canvas: max-w-4xl mx-auto
- Modal dialogs: max-w-2xl
- Data tables: full-width within container

**Grid Systems:**
- Form builder: Single column for clarity
- Dashboard cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Response table: Full-width responsive table

---

## Component Library

### Navigation & Layout

**Top Navigation Bar:**
- Fixed horizontal bar (h-16)
- Logo/app name (left)
- Primary actions: "Create Form" button (right)
- User menu/avatar (far right)
- Subtle bottom border for definition

**Sidebar (Dashboard View):**
- Width: w-64 on desktop, collapsible on mobile
- Navigation items with icons from Heroicons
- Active state indication with subtle background
- Sections: "My Forms", "Responses", "Settings"

### Form Builder Interface

**Canvas Area:**
- Clean white workspace
- Form preview in center (max-w-2xl)
- Live preview of form as user builds

**Field Toolbox Panel:**
- Left sidebar (w-72)
- Field type buttons: Text Input, Select Dropdown, Checkbox, Text Area
- Drag-and-drop or click-to-add interaction
- Icons for each field type (Heroicons)

**Field Configuration Panel:**
- Right sidebar (w-80) appears when field selected
- Field label input
- Required toggle switch
- Field-specific options (dropdown options, checkbox label)
- Delete field button at bottom

**Field Cards (In Canvas):**
- Border with rounded corners (rounded-lg border)
- Padding: p-4
- Hover state for selection
- Drag handle icon (left edge)
- Field type badge (top-right)
- Label preview
- Required indicator (asterisk)

### Forms & Inputs

**Text Inputs:**
- Height: h-11
- Rounded corners: rounded-md
- Border: border with focus ring
- Padding: px-4 py-2
- Placeholder text styling

**Select Dropdowns:**
- Same sizing as text inputs
- Chevron icon indicator
- Custom dropdown menu styling

**Checkboxes:**
- Size: w-5 h-5
- Rounded: rounded-md
- Checked state with checkmark icon
- Label aligned to right with ml-3

**Toggle Switches:**
- Width: w-11, height: h-6
- Rounded-full
- Sliding indicator dot
- Use for "Required" field setting

**Buttons:**
- Primary: px-6 py-2.5 rounded-md font-medium
- Secondary: border variant
- Icon buttons: Square (w-10 h-10) for actions
- Destructive actions: outlined treatment

### Data Display

**Response Table:**
- Sticky header row
- Striped rows (alternate subtle background)
- Cell padding: px-4 py-3
- Sortable column headers with sort icons
- Overflow: horizontal scroll on mobile
- Column widths: Auto for form fields, fixed for timestamp/actions
- Empty state illustration when no responses

**Stats Cards (Dashboard):**
- Rounded cards: rounded-lg
- Padding: p-6
- Large number display: text-4xl font-bold
- Label below: text-sm
- Metric trend indicator (optional)
- Grid layout: 3 cards across on desktop

**Charts:**
- Use Chart.js library via CDN
- Container height: h-80
- Bar charts for multiple choice responses
- Pie charts for checkbox selections
- Clean axis labels and legends
- Padding within chart containers: p-6

### Interactive Elements

**Modal Dialogs:**
- Backdrop: Semi-transparent overlay
- Modal: rounded-lg shadow-2xl
- Header: px-6 py-4 with close button
- Content: px-6 py-4
- Footer: px-6 py-4 with action buttons (right-aligned)
- Max height with scroll for overflow

**Share Link Dialog:**
- Copyable URL input (read-only)
- Copy button with success feedback
- QR code display (using QRCode.js library)
- Social share options

**Dropdown Menus:**
- Absolute positioning
- Rounded: rounded-md
- Shadow: shadow-lg
- Menu items: px-4 py-2 with hover state
- Dividers between groups

**Toast Notifications:**
- Fixed position (top-right)
- Rounded: rounded-md
- Icon + message + dismiss button
- Auto-dismiss after 5 seconds
- Success, error, info variants

### Status & Feedback

**Badges:**
- Rounded-full with px-3 py-1
- Text: text-xs font-medium
- Use cases: Form status (Active/Draft), Response count
- Inline with titles

**Loading States:**
- Spinner: Heroicons spinner icon
- Skeleton screens for table/cards loading
- Disabled state for buttons during actions

**Empty States:**
- Centered content
- Icon above text (from Heroicons)
- Descriptive message
- Call-to-action button
- Use in: No forms created, No responses yet

---

## Page Layouts

### Dashboard
- Top nav bar
- Left sidebar navigation
- Main content: Stats cards (3-column grid) → Forms list (cards or table)
- Forms displayed as cards with: Title, response count badge, last modified, actions menu

### Form Builder
- Top nav with form title (editable inline), Save/Publish buttons
- Three-column layout: Field toolbox | Canvas | Properties panel
- Bottom: Preview button

### Form Public View
- Centered form (max-w-2xl)
- Clean header with form title and description
- Form fields stacked vertically with spacing (space-y-6)
- Submit button at bottom
- Success state after submission

### Response View
- Top: Form title and stats summary
- Tab navigation: Table View | Charts View
- Table view: Full-width responsive table with export button
- Charts view: Grid of charts (2-column on desktop)
- Filter/search controls above table

---

## Accessibility
- All form inputs have associated labels (not placeholders)
- Focus states clearly visible on all interactive elements
- Keyboard navigation throughout
- ARIA labels for icon-only buttons
- Color contrast meets WCAG AA standards
- Form validation messages announced to screen readers

---

## Assets

**Icons:** Heroicons (via CDN) - outline style for toolbar, solid for status indicators

**Charts:** Chart.js (via CDN)

**QR Codes:** QRCode.js library (via CDN) for share functionality

**Fonts:** 
- Inter (weights: 400, 500, 600)
- JetBrains Mono (weight: 400)

---

## Animations

Minimal, purposeful animations only:
- Button hover: subtle scale (scale-[1.02])
- Modal entry: fade-in with subtle slide
- Toast notifications: slide-in from right
- Form field focus: smooth border transition
- NO scroll-triggered animations
- NO complex page transitions