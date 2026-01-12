# UI/UX Design Documentation

## Design Philosophy

This widget canvas follows a **brutally minimal** aesthetic inspired by early Apple design principles:

### Core Principles
1. **Clean White Space** - Light gray background (#fafafa) with pure white widgets
2. **Subtle Borders** - Delicate #e5e5e5 borders, no harsh lines
3. **Minimal Shadows** - Soft, barely-there shadows that lift elements slightly
4. **System Fonts** - SF Pro / Apple system fonts for clean, native feel
5. **No Gradients** - No colors except black, white, and grays
6. **Purposeful Animations** - Smooth transitions only where they add clarity

## Layout Structure

```
┌─────────────────────────────────────────────────┐
│                                                 │
│              Infinite Canvas                    │
│              (#fafafa background)               │
│                                                 │
│    ┌──────────────┐      ┌──────────────┐     │
│    │   Widget 1   │      │   Widget 2   │     │
│    │              │      │              │     │
│    │              │      │              │     │
│    └──────────────┘      └──────────────┘     │
│                                                 │
│                                                 │
│              ┌──────────────────┐              │
│              │  describe widget │ ← Input      │
│              └──────────────────┘              │
│              press enter to generate           │
└─────────────────────────────────────────────────┘
```

## Component Styles

### Command Input (Bottom)
- **Position**: Fixed at bottom, centered
- **Width**: 500px
- **Background**: Pure white (#ffffff)
- **Border**: #e5e5e5, transitions to black on focus
- **Border Radius**: Fully rounded (rounded-full)
- **Padding**: 16px vertical, 24px horizontal
- **Font Size**: 15px
- **Shadow**: Subtle, increases on focus
- **Placeholder**: "describe a widget..." in light gray
- **Loading State**: Spinning circle on right side

### Widget Container
- **Background**: Pure white (#ffffff)
- **Border**: 1px solid #e5e5e5
- **Border Radius**: 8px (rounded-lg)
- **Shadow**:
  - Default: Soft shadow
  - Hover: Medium shadow
  - Dragging: Large shadow
- **Default Size**: 320px × 400px
- **Cursor**: Grab on header, grabbing when dragging

### Widget Header
- **Background**: White
- **Border Bottom**: 1px solid #e5e5e5
- **Padding**: 12px 16px
- **Font Size**: 14px
- **Font Weight**: 500 (medium)
- **Elements**:
  - Title (left, truncated if too long)
  - Edit button (right, subtle hover state)
  - Close button (×, right)

### Edit Panel (when editing)
- **Background**: #fafafa (slightly darker than canvas)
- **Border Bottom**: 1px solid #e5e5e5
- **Padding**: 12px 16px
- **Input**:
  - Border: 1px solid #e5e5e5
  - Focus: Border becomes black
  - Border Radius: 6px
  - Font Size: 13px
- **Button**:
  - Black background, white text
  - Hover: Slightly lighter (#333)
  - Disabled: 50% opacity

### Widget Content Area
- **Padding**: Varies by widget (typically 24px)
- **Height**: Fills remaining space after header
- **Overflow**: Auto scroll
- **Scrollbar**: Custom styled (8px, rounded, gray)

## Typography

### Fonts
```css
font-family: -apple-system, BlinkMacSystemFont,
             'SF Pro Display', 'SF Pro Text',
             system-ui, sans-serif;
```

### Font Sizes
- Widget Header: 14px
- Command Input: 15px
- Command Hint: 13px
- Buttons: 13px
- Widget Content: Varies (typically 14px)

### Font Weights
- Regular: 400
- Medium: 500
- Light: 300 (for large numbers in widgets)

## Colors

### Main Palette
```css
--background: #fafafa;      /* Canvas background */
--foreground: #0a0a0a;      /* Primary text */
--border: #e5e5e5;          /* All borders */
--widget-bg: #ffffff;       /* Widget backgrounds */
--shadow: rgba(0,0,0,0.04); /* Subtle shadows */
```

### Interactive States
- **Default**: Black text, white background
- **Hover**: Light gray background (#f5f5f5 or #f9f9f9)
- **Active**: Slightly darker
- **Focus**: Black border instead of gray
- **Disabled**: 50% opacity

## Animations

### Transitions
```css
/* Standard transition for most elements */
transition: all 0.2s ease;

/* Shadow changes */
transition: shadow 0.2s ease;

/* Scale changes (buttons) */
transition: transform 0.15s ease;
```

### Micro-interactions
1. **Button Hover**: Scale to 95% (`transform: scale(0.95)`)
2. **Input Focus**: Border color change + shadow increase
3. **Widget Drag**: Shadow intensifies
4. **Widget Hover**: Shadow slightly increases

## Widget-Specific Styles

### Todo List
- Checkbox: 18px, clean rounded corners
- Items: Hover background (#f9f9f9)
- Strike-through: 50% opacity for completed items
- Delete button: Appears on hover

### Counter
- Large display: 72px, font-weight 300
- Buttons: Circular, 60px diameter
- Reset: Smaller, pill-shaped

### Calculator
- Grid layout: 4 columns, equal spacing
- Buttons: Rounded (8px), consistent padding
- Display: Right-aligned, monospaced numbers
- Operators: Black background, white text
- Numbers: White background, black text

### Timer
- Display: 48px, monospaced
- Buttons: Pill-shaped, consistent sizing
- Start: Black background
- Stop/Reset: White background

### Notes
- No borders inside
- Full width/height textarea
- Line height: 1.6
- Font size: 14px

## Responsive Behavior

Currently optimized for desktop. For mobile adaptation:
- Command input should be full width with margin
- Widgets should snap to prevent off-screen positioning
- Consider a grid layout for small screens
- Touch gestures for drag (already works)

## Accessibility Notes

### Current State
- Semantic HTML structure
- Keyboard navigation for inputs (Enter to submit)
- Focus states visible
- Readable contrast ratios

### Future Improvements
- Add ARIA labels
- Keyboard shortcuts for widget management
- Screen reader announcements
- Focus management when editing

## Visual Hierarchy

1. **Primary**: Command input (bottom, centered, always visible)
2. **Secondary**: Widget headers (immediately visible when present)
3. **Tertiary**: Widget content (user focuses when interacting)
4. **Subtle**: Edit controls (appear only when needed)

## Empty State

When no widgets exist:
- Clean, empty canvas
- Command input is the focal point
- User's attention naturally drawn to input
- Minimalist, unintimidating

## Design Inspiration

This design draws from:
- Early Apple interface guidelines
- Swiss design principles
- Brutalist architecture
- Japanese minimalism (ma - negative space)
- Dieter Rams' "Less, but better"

The result: A canvas that feels like a **clean desk** - ready for work, never cluttered, always calm.
