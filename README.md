# 🍛 Indian Fitness & Nutrition Assistant Chrome Extension

A personalized Indian fitness and nutrition assistant built using the **Perception–Memory–Decision–Action (PMDA)** architecture. This Chrome extension provides AI-powered Indian meal recommendations based on your fitness goals, budget, and nutritional needs, specializing in traditional Indian cuisine and regional dishes.

## ✨ Features

### Core Functionality
- **Personalized Indian Nutrition Planning**: Get traditional Indian meal recommendations tailored to your fitness goals
- **AI-Enhanced Indian Recommendations**: Optional Gemini 2.0 API integration for advanced Indian meal suggestions
- **Budget-Conscious Indian Recommendations**: Find authentic Indian meals that fit your daily and per-meal budget (in Indian Rupees ₹)
- **Nutritional Analysis**: Track calories, protein, carbs, and fats
- **Progress Tracking**: Monitor your nutrition progress with visual charts
- **Persistent Storage**: Your data is saved across browser sessions

### Fitness Goals Supported
- 🎯 **Weight Loss**: Calorie deficit with high protein
- 💪 **Muscle Gain**: Calorie surplus with optimal protein intake
- 🏋️ **Strength Gain**: Performance-focused nutrition
- 🏃 **Endurance Gain**: Carbohydrate-focused energy optimization

### User Input Collection
- Age, gender, height, weight
- Fitness goal selection
- Timeline for achieving goals
- Recent meal history (optional)
- Daily budget and next meal budget (in Indian Rupees ₹)
  - Minimum daily budget: ₹50
  - Minimum meal budget: ₹20
  - Budget categories: Budget (<₹50), Moderate (₹50-100), Premium (>₹100)
- **Gemini 2.0 API Key** (optional for enhanced AI recommendations)

## 🏗️ Architecture

This extension implements the **PMDA (Perception–Memory–Decision–Action)** architecture:

### 📊 Perception Module (`perception.py`)
- Processes and structures user inputs
- Builds structured queries from raw form data
- Analyzes recent meals for nutritional insights
- Creates search queries for meal recommendations

### 🧠 Memory Module (`memory.py`)
- Stores user data using Pydantic models
- Manages persistent storage across sessions
- Tracks meal history and recommendations
- Provides nutrition summaries and progress tracking

### 🤔 Decision Module (`decision.py`)
- Combines system prompts with user queries
- Calculates nutritional targets based on user profile
- Generates meal recommendations with reasoning
- Provides confidence scores for recommendations

### ⚡ Action Module (`action.py`)
- Executes internet searches for meal recommendations
- Analyzes nutritional content of meals
- Estimates meal costs and budget utilization
- Integrates with external APIs and services

## 🚀 Installation

### Prerequisites
- Google Chrome browser
- Python 3.8+ (for backend processing)
- Node.js (optional, for development)

### Setup Instructions

1. **Clone or Download the Extension**
   ```bash
   git clone <repository-url>
   cd fitness_agent_chrome_extension
   ```

2. **Install Python Dependencies**
   ```bash
   pip install -r requirements.txt
   ```

3. **Load Extension in Chrome**
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" in the top right
   - Click "Load unpacked" and select the extension folder
   - The extension icon should appear in your toolbar

4. **Configure Backend (Optional)**
   - The extension works with simulated data by default
   - For full functionality, set up the Python backend server
   - Update API endpoints in the JavaScript files

## 📱 Usage

### Getting Started
1. Click the extension icon in your Chrome toolbar
2. Fill in your fitness profile:
   - Personal details (age, gender, height, weight)
   - Fitness goal and timeline
   - Budget information
   - Recent meals (optional)

3. **Optional**: Set up AI enhancement:
   - Go to the "Settings" tab
   - Enter your Gemini 2.0 API key (get free key from [Google AI Studio](https://makersuite.google.com/app/apikey))
   - Select "Enhanced (With Gemini AI)" mode
   - Test your API key

4. Click "Generate Recommendation" to get personalized meal suggestions

### Features Overview
- **Input Tab**: Enter your fitness data and get recommendations
- **Tracker Tab**: View your nutrition progress and daily targets
- **Settings Tab**: Configure Gemini API key and AI enhancement mode
- **Context Menu**: Right-click selected text to analyze nutrition info

### Data Storage
- All your data is stored locally in Chrome's storage
- API keys are stored securely and only used when you enable AI enhancement
- Data persists across browser sessions
- **Privacy Note**: When using Gemini AI, your fitness data is sent to Google's servers for processing

## 🛠️ Development

### Project Structure
```
fitness_agent_chrome_extension/
├── manifest.json              # Extension configuration
├── popup.html                 # Main UI
├── popup.js                   # Frontend logic
├── background.js              # Service worker
├── backend/                   # PMDA Architecture
│   ├── __init__.py
│   ├── perception.py          # Input processing
│   ├── memory.py              # Data storage
│   ├── decision.py            # Recommendation logic
│   └── action.py              # External interactions
├── requirements.txt           # Python dependencies
└── README.md                  # This file
```

### Key Components

#### Frontend (JavaScript)
- **popup.js**: Main application logic and UI interactions
- **background.js**: Service worker for background tasks
- **popup.html**: User interface with modern CSS styling

#### Backend (Python)
- **perception.py**: Processes user inputs and builds queries
- **memory.py**: Manages data storage with Pydantic models
- **decision.py**: Makes nutrition recommendations
- **action.py**: Handles external API calls and searches

### Customization

#### Adding New Fitness Goals
1. Update the `fitness_goal_mappings` in `perception.py`
2. Add corresponding system prompts in `decision.py`
3. Update the UI dropdown in `popup.html`

#### Modifying Nutritional Calculations
1. Edit the `_calculate_nutritional_targets` method in `decision.py`
2. Adjust BMR calculations and macro ratios
3. Update the frontend display logic in `popup.js`

#### Adding New Data Sources
1. Extend the `search_internet` method in `action.py`
2. Add new API integrations
3. Update the data parsing logic

## 🔧 Configuration

### Gemini API Key Setup

You can configure your Gemini API key in two ways:

#### Method 1: Through the Extension UI (Recommended)
1. **Get your API key**:
   - Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Create a new API key
   - Copy the key

2. **Add to extension**:
   - Open the extension
   - Go to the "Settings" tab
   - Paste your API key in the "Gemini 2.0 API Key" field
   - Set AI mode to "Enhanced"
   - Click "Save Settings"
   - Test your API key with the "Test API Key" button

#### Method 2: Using .env File (For Developers)
1. **Create .env file**:
   ```bash
   cd fitness_agent_chrome_extension
   cp .env.example .env
   ```

2. **Edit .env file**:
   ```env
   GEMINI_API_KEY=your_actual_api_key_here
   AI_MODE=enhanced
   ```

3. **Benefits of .env method**:
   - API key is automatically loaded when backend processes requests
   - No need to manually enter in UI
   - Better for development and testing
   - More secure (key not stored in browser storage)

### Extension Settings
The extension supports various configuration options:
- Theme selection (light/dark)
- Unit preferences (metric/imperial)
- Notification settings
- Data retention policies

### Backend Configuration
- API endpoints for external services
- Search engine preferences
- Nutritional database sources
- Machine learning model settings

## 🧪 Testing

### Running Tests
```bash
# Install test dependencies
pip install pytest pytest-asyncio

# Run Python backend tests
pytest backend/

# Run JavaScript tests (if implemented)
npm test
```

### Manual Testing
1. Load the extension in Chrome
2. Test all form inputs and validations
3. Verify data persistence across sessions
4. Test recommendation generation
5. Check nutrition tracking functionality

## 🚀 Future Enhancements

### Planned Features
- **Enhanced AI Integration**: Support for multiple AI providers (OpenAI, Anthropic, Claude)
- **Recipe Database**: Integration with popular recipe APIs
- **Meal Planning**: Weekly meal plan generation
- **Shopping Lists**: Automatic grocery list creation
- **Restaurant Integration**: Find healthy options at nearby restaurants
- **Social Features**: Share progress with friends
- **Mobile App**: Companion mobile application
- **Voice Input**: Voice-activated meal logging

### Technical Improvements
- **Real-time Updates**: Live nutrition tracking
- **Machine Learning**: Personalized recommendation algorithms
- **API Integration**: Connect with fitness trackers and apps
- **Offline Support**: Work without internet connection
- **Multi-language**: Support for multiple languages

## 🤝 Contributing

We welcome contributions! Please see our contributing guidelines:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

### Development Guidelines
- Follow the PMDA architecture pattern
- Use Pydantic models for data validation
- Write comprehensive tests
- Document new features
- Follow the existing code style

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

### Common Issues
- **Extension not loading**: Check Chrome developer console for errors
- **Recommendations not working**: Verify all form fields are filled
- **Data not saving**: Check Chrome storage permissions

### Getting Help
- Check the GitHub issues page
- Review the documentation
- Contact the development team

## 🙏 Acknowledgments

- Built with the PMDA architecture pattern
- Uses Pydantic for data validation
- Chrome Extension APIs for browser integration
- Modern web technologies for the user interface

---

**Made with ❤️ for fitness enthusiasts who want personalized nutrition guidance**
