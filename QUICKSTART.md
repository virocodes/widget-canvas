# Quick Start Guide

## Your Widget Canvas App is Ready! 🎉

The development server is already running at **http://localhost:3000**

## What You Can Do Right Now

1. **Open your browser** to http://localhost:3000
2. **Type in the input box** at the bottom of the screen:
   - "build a small to do list widget"
   - "create a notes widget"
   - "make a counter"
   - "build a timer"
   - "create a calculator"

3. **Interact with widgets**:
   - **Drag** - Click and drag the header to move widgets around
   - **Edit** - Click "edit" button, describe changes, press Enter
   - **Delete** - Click the "×" button to remove a widget

4. **Everything auto-saves** - Close and reopen your browser, your widgets will still be there!

## Try These Commands

```
build a small to do list widget
create a simple notes widget
make a counter widget
build a timer or stopwatch
create a calculator
```

## Project Structure

```
widget-canvas/
├── app/
│   ├── components/
│   │   ├── Canvas.tsx           # Main canvas container
│   │   ├── CommandInput.tsx     # Bottom input box
│   │   ├── WidgetContainer.tsx  # Draggable widget wrapper
│   │   └── WidgetRenderer.tsx   # Executes widget code
│   ├── api/
│   │   ├── generate/route.ts    # Widget generation API
│   │   └── edit/route.ts        # Widget editing API
│   ├── types.ts                 # TypeScript interfaces
│   ├── globals.css              # Global styles
│   └── page.tsx                 # Main page
├── INTEGRATION_GUIDE.md         # How to add AI (Claude/OpenAI)
└── README.md                    # Full documentation
```

## Next Steps

### Add AI-Powered Generation (Optional)

See `INTEGRATION_GUIDE.md` for detailed instructions on integrating:
- Claude API (Anthropic)
- OpenAI GPT-4

This will enable truly dynamic widget generation instead of the current template-based system.

### Customize the UI

Edit `app/globals.css` to change:
- Background color (currently `#fafafa`)
- Widget styling
- Border colors
- Shadows

### Add New Widget Templates

Edit `app/api/generate/route.ts` to add more pre-built widgets.

## Development Commands

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Tips

- All widget data is stored in localStorage
- Widgets use vanilla JavaScript (no React inside widgets)
- Each widget has access to `data` object for persistence
- Call `setData(newData)` to save widget state
- The canvas is infinite - spread widgets out as much as you want!

## Have Fun!

Create as many widgets as you want. Move them around. Build your perfect dashboard. This is your canvas - make it yours! ✨
