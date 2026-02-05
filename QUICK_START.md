# Quick Start Guide - Cypienta Usage Dashboard

## 🚀 Getting Started

### Prerequisites
- Python 3.13+
- Virtual environment (`.venv` folder)
- Django 5.1.1

### Step 1: Navigate to Project
```bash
cd f:\Work\testproject\testproject
```

### Step 2: Start Django Server
```bash
python manage.py runserver 0.0.0.0:8000
```

You should see:
```
Starting development server at http://127.0.0.1:8000/
```

### Step 3: Open Dashboard
Visit: **http://127.0.0.1:8000/**

---

## 📖 Usage Instructions

### Simulate Usage
1. Click the **🎲 Simulate Usage** button
2. A random usage value (0-100) is generated and sent to the API
3. The chart automatically refreshes with the new data
4. A success message confirms the recording

### View Usage Data by Time Frame
1. Select a preset time frame button:
   - Last 15m / 30m / 1h / 3h / 12h / 1d / 7d / All Time
2. The chart and statistics update instantly
3. Active button is highlighted in purple

### Custom Date Range
1. Enter **Start Date** (YYYY-MM-DD format)
2. Enter **End Date** (YYYY-MM-DD format)
3. Click **Apply** button
4. Chart filters and displays data for that period

### View Statistics
The dashboard shows real-time calculations:
- **Total Usage**: Sum of all usage values
- **Average Usage**: Mean value
- **Max Usage**: Highest recorded value
- **Records Count**: Number of data points

---

## 🔌 API Endpoints

### Dashboard
- `GET /` → Renders main dashboard

### Backend API
- `POST /api/simulate-usage/` → Record random usage
  - Returns: `{usage_id, usage, timestamp}`
  
- `GET /api/usage-data/` → Fetch usage history
  - Query params: `timeframe` or `start_date`/`end_date`
  - Returns: Array of usage records

---

## 🧪 Testing API Connectivity

Run the included test suite:
```bash
python test_api.py
```

Expected output:
```
✓ Health check passed
✓ User info retrieved
✓ Usage recorded
✓ Usage history retrieved (N records)
All tests passed!
```

---

## 📱 Responsive Design

The dashboard works on all devices:
- **Desktop**: Full layout with all features
- **Tablet**: Optimized grid layout
- **Mobile**: Single column, touch-friendly buttons

---

## 🛑 Stopping the Server

Press **Ctrl+Break** or **Ctrl+C** in the terminal

---

## 🐛 Troubleshooting

### "ModuleNotFoundError: No module named 'requests'"
- Not needed! The project uses built-in `urllib` instead

### "Cannot connect to external API"
- Verify internet connection
- Check if API server is up: http://172.105.22.242:5000/health
- Ensure API key is correct in settings.py

### Chart not displaying
- Check browser console (F12) for JavaScript errors
- Ensure Chart.js CDN is accessible
- Try refreshing the page

### Date filter not working
- Ensure dates are in YYYY-MM-DD format
- Check that start_date ≤ end_date
- The external API must have data for that period

---

## 📊 Example Workflow

1. **Load Dashboard** → See user info and empty chart
2. **Click Simulate Usage (5 times)** → Generate 5 data points
3. **Select "Last 1d"** → Filter to show recent data
4. **View Statistics** → See totals and averages
5. **Custom Range** → View specific date period
6. **Refresh Chart** → Update with any new data

---

## 🎯 Key Features

✅ Real-time usage tracking  
✅ Interactive line charts  
✅ Multiple time frame filters  
✅ Custom date range selection  
✅ Statistics dashboard  
✅ Professional UI design  
✅ Fully responsive  
✅ Error handling  
✅ User-friendly messages  

---

## 📞 Support

For detailed information, see `PROJECT_COMPLETION_REPORT.md`

---

**Last Updated**: February 5, 2026  
**Status**: ✅ Ready to Use
