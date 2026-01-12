# Widget Canvas

A minimal, clean web app where you can generate and interact with small widgets on a blank canvas.

## Features

- **Widget Generation**: Type a description in the command input and press Enter to generate widgets
- **Drag & Drop**: Click and drag widgets to reposition them on the canvas
- **Edit Widgets**: Click the "edit" button to modify existing widgets through natural language
- **Delete Widgets**: Remove widgets you no longer need
- **Local Storage**: All widgets and their data persist automatically in localStorage
- **Pre-built Widgets**:
  - Todo List - Add and check off tasks
  - Notes - Simple text notes
  - Counter - Increment, decrement, reset
  - Timer/Stopwatch - Track time
  - Calculator - Basic calculator

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

1. Type a widget description in the input box at the bottom (e.g., "build a small to do list widget")
2. Press Enter to generate the widget
3. Drag widgets around the canvas to organize them
4. Click "edit" on any widget to modify it
5. Click "×" to delete a widget
6. All changes are automatically saved to localStorage

## Tech Stack

- Next.js 16 with App Router
- TypeScript
- Tailwind CSS
- Vanilla JavaScript for widget execution

## Future Enhancements

- Backend API integration for AI-powered widget generation
- More sophisticated widget editing with Claude API
- Widget resizing
- Widget templates library
- Export/import widget configurations
- Multi-user collaboration
