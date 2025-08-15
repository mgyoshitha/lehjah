# AI-Powered Financial Dashboard Frontend

A modern, responsive React frontend for the AI-Powered Financial Dashboard backend. This frontend provides a comprehensive interface for managing financial documents, viewing analytics, and generating financial reports.

## Features

- **Modern Dark Theme UI** - Beautiful dark theme matching the design from the images
- **Document Management** - Upload, categorize, and manage financial documents
- **AI-Powered Analysis** - Integrates with backend AI services for document processing
- **Financial Analytics** - Interactive charts and visualizations
- **Comprehensive Reports** - Balance sheet, profit & loss, trial balance, and cash flow statements
- **Responsive Design** - Works on desktop, tablet, and mobile devices
- **Real-time Updates** - Live data updates from the backend

## Tech Stack

- **React 18** - Modern React with hooks
- **JavaScript** - Pure JavaScript (no TypeScript)
- **CSS3** - Custom CSS with utility classes
- **Recharts** - Interactive charts and visualizations
- **Axios** - HTTP client for API communication
- **React Router** - Client-side routing
- **React Dropzone** - File upload with drag & drop
- **React Hot Toast** - Toast notifications

## Prerequisites

- Node.js 16+ and npm
- Backend API running on `http://localhost:8000`
- Modern web browser

## Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm start
   ```

3. **Open your browser:**
   Navigate to `http://localhost:3000`

## Project Structure

```
src/
├── components/           # React components
│   ├── Dashboard.js     # Main dashboard with metrics and charts
│   ├── Navigation.js    # Top navigation bar
│   ├── DocumentUpload.js # File upload with drag & drop
│   ├── DocumentTable.js # Documents table with actions
│   ├── RecentActivity.js # Recent financial activities
│   ├── FinancialStatements.js # Financial reports and statements
│   └── [Other pages].js # Placeholder components for other sections
├── App.js               # Main app component with routing
├── index.js             # App entry point
└── index.css            # Global styles and utility classes
```

## API Integration

The frontend integrates with your FastAPI backend through the following endpoints:

- `GET /dashboard-summary/` - Fetch dashboard metrics
- `GET /transactions/` - Get all transactions
- `POST /generate-presigned-url` - Generate S3 upload URLs
- `POST /analyze-s3-document` - Analyze uploaded documents
- `POST /generate-financial-statements/` - Generate financial reports
- `POST /reset-data/` - Reset all data

## Key Features

### 1. Dashboard Overview
- Financial metrics (Cash Balance, Revenue, Expenses, Net Burn)
- Interactive charts (Cash Flow Trend, Monthly Comparison)
- AI Accounting Assistant section
- Last updated timestamp

### 2. Document Management
- Drag & drop file upload
- Support for PDF, DOCX, TXT, CSV, Excel files
- Real-time upload progress
- Document categorization and status tracking
- Delete functionality

### 3. Financial Analytics
- Cash flow trend visualization
- Monthly comparison charts
- Revenue vs. expenses analysis
- Interactive charts with tooltips

### 4. Financial Statements
- Balance Sheet with grouped accounts
- Profit & Loss statement
- Trial Balance
- Cash Flow statement
- Tabbed interface for easy navigation

### 5. Recent Activity
- Chronological list of recent transactions
- Activity descriptions and amounts
- Visual indicators for different transaction types

## Customization

### Styling
The app uses custom CSS with utility classes. You can modify `src/index.css` to:
- Change color scheme
- Adjust spacing and typography
- Modify component styles
- Add new utility classes

### API Configuration
Update the `API_BASE_URL` in components to point to your backend:
```javascript
const API_BASE_URL = 'http://localhost:8000'; // Change this to your backend URL
```

### Adding New Pages
1. Create a new component in `src/components/`
2. Add the route in `src/App.js`
3. Add navigation item in `src/components/Navigation.js`

## Development

### Available Scripts
- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App

### Code Style
- Use functional components with hooks
- Follow React best practices
- Use consistent naming conventions
- Add proper error handling

## Deployment

### Build for Production
```bash
npm run build
```

### Deploy to S3
The build output can be deployed to AWS S3 or any static hosting service.

### Environment Variables
Create a `.env` file for environment-specific configuration:
```
REACT_APP_API_URL=http://localhost:8000
REACT_APP_S3_BUCKET=your-bucket-name
```

## Troubleshooting

### Common Issues

1. **Backend Connection Error**
   - Ensure your backend is running on `http://localhost:8000`
   - Check CORS configuration in backend
   - Verify API endpoints are working

2. **File Upload Issues**
   - Check S3 bucket permissions
   - Verify AWS credentials configuration
   - Ensure file types are supported

3. **Charts Not Rendering**
   - Check if Recharts library is properly installed
   - Verify data format matches chart expectations
   - Check browser console for errors

### Debug Mode
Enable debug logging by checking browser console and network tab for detailed information.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For support and questions:
- Check the troubleshooting section
- Review backend API documentation
- Open an issue on GitHub

---

**Note:** This frontend is designed to work with the AI-Powered Financial Dashboard backend. Ensure your backend is properly configured and running before using the frontend. 