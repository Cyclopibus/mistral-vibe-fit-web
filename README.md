# ⚠️ AI-GENERATED CODE - DO NOT USE AS EXAMPLE

**WARNING**: This repository contains 100% AI-generated code created to test the code version of Mistral Vibe from the web. The code in this repository should **NOT** be used as examples, references, or templates for your own projects. It is purely experimental and may contain errors, anti-patterns, or incomplete implementations.

---

# FIT Metrics Dashboard

A React-based dashboard application for visualizing Garmin FIT file data served by the [mistral-vibe-fit-api](https://github.com/Cyclopibus/mistral-vibe-fit-api).

## Features

### Dashboard
- **Widget System**: Customizable widgets for different metrics (power, speed, heart rate, cadence, altitude)
- **Multiple Views**: Toggle between list view, graph view, or both for each metric
- **Real-time Data**: Live connection to the backend API
- **Summary Statistics**: Overview of total activities, distance, and duration

### Activities
- **Activity List**: Browse all uploaded activities with filtering and sorting
- **Detailed View**: View comprehensive details for each activity including sessions and laps
- **Search & Filter**: Filter by date range, activity type, and search by name or ID
- **Pagination**: Load more activities as you scroll

### Metrics Visualization
- **Interactive Charts**: Line, bar, and area charts powered by Recharts
- **Time Series Analysis**: View trends over daily, weekly, or monthly periods
- **Multi-Metric Comparison**: Compare multiple metrics side by side
- **Statistics**: Min, max, mean, median, and standard deviation for each metric

### Upload
- **Drag & Drop**: Easy file upload with drag and drop support
- **Batch Upload**: Upload multiple FIT files at once
- **Progress Tracking**: Real-time upload progress
- **Validation**: Automatic file type and size validation

### Settings
- **Widget Visibility**: Show or hide individual widgets on the dashboard
- **Theme**: Light and dark mode support
- **Layout**: Choose between grid and list layouts
- **Default View**: Set default view mode for metrics

## Tech Stack

- **Frontend Framework**: React 18
- **CSS Framework**: Tailwind CSS
- **Routing**: React Router DOM 6
- **Charts**: Recharts
- **HTTP Client**: Axios
- **Date Handling**: date-fns
- **Icons**: Lucide React
- **File Upload**: react-dropzone

## Getting Started

### Prerequisites

- Node.js 16+ (recommended: 18+)
- npm or yarn
- Backend API running on `http://localhost:8000`

### Installation

1. Clone the repository:
```bash
git clone https://github.com/Cyclopibus/mistral-vibe-fit-web.git
cd mistral-vibe-fit-web
```

2. Install dependencies:
```bash
npm install
# or
yarn install
```

3. Start the development server:
```bash
npm start
# or
yarn start
```

The app will open in your default browser at `http://localhost:3000`.

### Configuration

Create a `.env` file in the project root to configure the API URL:

```env
REACT_APP_API_URL=http://localhost:8000
```

If not specified, the app will default to `http://localhost:8000`.

## Project Structure

```
project/
├── public/                    # Static files
│   └── index.html            # HTML template
├── src/
│   ├── components/           # Reusable UI components
│   │   ├── ActivityCard.jsx
│   │   ├── FilterBar.jsx
│   │   ├── Layout.jsx
│   │   ├── MetricCard.jsx
│   │   ├── MetricChart.jsx
│   │   ├── MetricList.jsx
│   │   ├── UploadZone.jsx
│   │   └── WidgetContainer.jsx
│   ├── hooks/                 # Custom React hooks
│   │   ├── useApi.js
│   │   └── useLocalStorage.js
│   ├── pages/                 # Page components
│   │   ├── Activities.jsx
│   │   ├── ActivityDetail.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Settings.jsx
│   │   └── Upload.jsx
│   ├── services/              # API services
│   │   └── api.js
│   ├── utils/                 # Utility functions
│   │   └── formatters.js
│   ├── App.js                # Main app with routes
│   ├── index.js              # Entry point
│   └── index.css             # Tailwind CSS imports
├── package.json
├── tailwind.config.js
└── README.md
```

## API Endpoints Used

The frontend connects to the following backend API endpoints:

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/health` | GET | Health check |
| `/activities` | GET | List activities |
| `/activities/{id}` | GET | Get activity details |
| `/upload` | POST | Upload FIT file |
| `/stats` | GET | Get aggregate statistics |
| `/trends` | GET | Get time series trends |
| `/bike-metrics/{id}` | GET | Get bike-specific metrics |

## Customization

### Adding New Widgets

1. Create a new widget component in the `src/components` directory
2. Add the widget to the dashboard in `src/pages/Dashboard.jsx`
3. Add the widget to the settings in `src/pages/Settings.jsx`
4. Add the widget visibility state in `src/hooks/useLocalStorage.js`

### Adding New Metrics

1. Add the metric to the formatters in `src/utils/formatters.js`
2. Add the metric to the available metrics in the dashboard and trends pages
3. Ensure the backend API supports the metric

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

MIT License
