/**
 * Background Service Worker for Fitness & Nutrition Assistant Chrome Extension
 * Handles extension lifecycle, storage management, and background tasks
 */

class FitnessAssistantBackground {
    constructor() {
        this.contextMenuListenerAdded = false;
        this.init();
    }

    init() {
        try {
            console.log('Starting Fitness Assistant initialization...');
            this.setupEventListeners();
            console.log('Event listeners setup complete');
            this.initializeStorage();
            console.log('Storage initialization complete');
            this.setupPeriodicTasks();
            console.log('Periodic tasks setup complete');
            console.log('Fitness Assistant initialization complete');
        } catch (error) {
            console.error('Error initializing Fitness Assistant:', error);
            console.error('Error stack:', error.stack);
        }
    }

    setupEventListeners() {
        try {
            console.log('Setting up event listeners...');
            
            // Extension installation/update
            if (chrome.runtime && chrome.runtime.onInstalled) {
                console.log('Adding onInstalled listener...');
                chrome.runtime.onInstalled.addListener((details) => {
                    this.handleInstallation(details);
                });
                console.log('onInstalled listener added');
            }

            // Extension startup
            if (chrome.runtime && chrome.runtime.onStartup) {
                console.log('Adding onStartup listener...');
                chrome.runtime.onStartup.addListener(() => {
                    this.handleStartup();
                });
                console.log('onStartup listener added');
            }

            // Message handling from popup/content scripts
            if (chrome.runtime && chrome.runtime.onMessage) {
                console.log('Adding onMessage listener...');
                chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
                    this.handleMessage(request, sender, sendResponse);
                    return true; // Keep message channel open for async responses
                });
                console.log('onMessage listener added');
            }

            // Storage change monitoring
            if (chrome.storage && chrome.storage.onChanged) {
                console.log('Adding storage change listener...');
                chrome.storage.onChanged.addListener((changes, namespace) => {
                    this.handleStorageChange(changes, namespace);
                });
                console.log('Storage change listener added');
            }

            // Context menu setup
            this.setupContextMenus();
            
            // Handle extension icon click
            if (chrome.action && chrome.action.onClicked) {
                console.log('Adding action click listener...');
                chrome.action.onClicked.addListener((tab) => {
                    this.openFitnessAssistant();
                });
                console.log('Action click listener added');
            }
            
            console.log('All event listeners setup complete');
        } catch (error) {
            console.error('Error setting up event listeners:', error);
            console.error('Error stack:', error.stack);
        }
    }

    handleInstallation(details) {
        console.log('Fitness Assistant extension installed/updated:', details.reason);
        
        if (details.reason === 'install') {
            // First time installation
            this.initializeDefaultSettings();
            this.showWelcomeNotification();
        } else if (details.reason === 'update') {
            // Extension update
            this.handleUpdate(details.previousVersion);
        }
    }

    handleStartup() {
        console.log('Fitness Assistant extension started');
        this.loadUserData();
    }

    async handleMessage(request, sender, sendResponse) {
        try {
            switch (request.action) {
                case 'processUserData':
                    const result = await this.processUserData(request.data);
                    sendResponse({ success: true, data: result });
                    break;

                case 'getUserData':
                    const userData = await this.getUserData();
                    sendResponse({ success: true, data: userData });
                    break;

                case 'saveUserData':
                    await this.saveUserData(request.data);
                    sendResponse({ success: true });
                    break;

                case 'searchNutritionInfo':
                    const searchResult = await this.searchNutritionInfo(request.query);
                    sendResponse({ success: true, data: searchResult });
                    break;

                case 'analyzeMeal':
                    const analysis = await this.analyzeMeal(request.mealDescription);
                    sendResponse({ success: true, data: analysis });
                    break;

                case 'getNutritionSummary':
                    const summary = await this.getNutritionSummary(request.days);
                    sendResponse({ success: true, data: summary });
                    break;

                case 'callGeminiAPI':
                    const geminiResult = await this.callGeminiAPI(request.data);
                    sendResponse(geminiResult);
                    break;

                case 'testGeminiAPI':
                    const testResult = await this.testGeminiAPI(request.data);
                    sendResponse(testResult);
                    break;

                default:
                    sendResponse({ success: false, error: 'Unknown action' });
            }
        } catch (error) {
            console.error('Error handling message:', error);
            sendResponse({ success: false, error: error.message });
        }
    }

    handleStorageChange(changes, namespace) {
        if (namespace === 'local') {
            console.log('Storage changed:', changes);
            
            // Handle specific storage changes
            if (changes.fitnessAssistantData) {
                this.onUserDataChanged(changes.fitnessAssistantData);
            }
        }
    }

    setupContextMenus() {
        // Create context menu for nutrition analysis
        console.log('Setting up context menus...');
        if (chrome.contextMenus) {
            try {
                // Try to remove the specific context menu first
                chrome.contextMenus.remove('analyzeNutrition', () => {
                    // Create context menu after removing any existing one
                    chrome.contextMenus.create({
                        id: 'analyzeNutrition',
                        title: 'Analyze nutrition info',
                        contexts: ['selection']
                    }, () => {
                        if (chrome.runtime.lastError) {
                            console.log('Context menu creation error:', chrome.runtime.lastError.message);
                        } else {
                            console.log('Context menu created successfully');
                        }
                    });
                });

                // Only add listener once by checking if it's already added
                if (!this.contextMenuListenerAdded) {
                    chrome.contextMenus.onClicked.addListener((info, tab) => {
                        if (info.menuItemId === 'analyzeNutrition') {
                            this.analyzeSelectedText(info.selectionText, tab);
                        }
                    });
                    this.contextMenuListenerAdded = true;
                    console.log('Context menu click listener added');
                }
            } catch (error) {
                console.log('Context menus not available:', error);
            }
        } else {
            console.log('chrome.contextMenus not available');
        }
    }

    initializeDefaultSettings() {
        const defaultSettings = {
            theme: 'light',
            units: 'metric',
            notifications: true,
            autoSave: true,
            dataRetention: 30 // days
        };

        chrome.storage.local.set({ 'fitnessAssistantSettings': defaultSettings });
    }

    initializeStorage() {
        // Initialize storage structure if it doesn't exist
        chrome.storage.local.get(['fitnessAssistantData', 'fitnessAssistantSettings'], (result) => {
            if (!result.fitnessAssistantData) {
                chrome.storage.local.set({ 'fitnessAssistantData': null });
            }
            if (!result.fitnessAssistantSettings) {
                this.initializeDefaultSettings();
            }
        });
    }

    async processUserData(userData) {
        // Simulate PMDA processing (in a real implementation, this would call Python backend)
        return new Promise((resolve) => {
            setTimeout(() => {
                const result = this.simulatePMDAProcessing(userData);
                resolve(result);
            }, 1000);
        });
    }

    simulatePMDAProcessing(userData) {
        // This would integrate with the Python PMDA backend
        const bmi = userData.weight / Math.pow(userData.height / 100, 2);
        
        // Calculate nutritional targets based on user profile
        let targetCalories, targetProtein, targetCarbs, targetFats;
        
        // BMR calculation
        if (userData.gender === 'male') {
            const bmr = 10 * userData.weight + 6.25 * userData.height - 5 * userData.age + 5;
            targetCalories = bmr * 1.55;
        } else {
            const bmr = 10 * userData.weight + 6.25 * userData.height - 5 * userData.age - 161;
            targetCalories = bmr * 1.55;
        }

        // Adjust based on fitness goal
        switch (userData.fitness_goal) {
            case 'weight_loss':
                targetCalories -= 400;
                targetProtein = userData.weight * 2.0;
                targetCarbs = (targetCalories * 0.35) / 4;
                targetFats = (targetCalories * 0.25) / 9;
                break;
            case 'muscle_gain':
                targetCalories += 300;
                targetProtein = userData.weight * 2.4;
                targetCarbs = (targetCalories * 0.40) / 4;
                targetFats = (targetCalories * 0.25) / 9;
                break;
            case 'strength_gain':
                targetProtein = userData.weight * 2.0;
                targetCarbs = (targetCalories * 0.45) / 4;
                targetFats = (targetCalories * 0.20) / 9;
                break;
            case 'endurance_gain':
                targetProtein = userData.weight * 1.4;
                targetCarbs = (targetCalories * 0.55) / 4;
                targetFats = (targetCalories * 0.25) / 9;
                break;
        }

        return {
            user_profile: {
                ...userData,
                bmi: Math.round(bmi * 10) / 10
            },
            nutritional_targets: {
                daily_calories: Math.round(targetCalories),
                daily_protein: Math.round(targetProtein),
                daily_carbs: Math.round(targetCarbs),
                daily_fats: Math.round(targetFats),
                per_meal_calories: Math.round(targetCalories / 4),
                per_meal_protein: Math.round(targetProtein / 4),
                per_meal_carbs: Math.round(targetCarbs / 4),
                per_meal_fats: Math.round(targetFats / 4)
            },
            recommendations: this.generateRecommendations(userData, targetCalories),
            confidence_score: 0.85
        };
    }

    generateRecommendations(userData, targetCalories) {
        const goal = userData.fitness_goal;
        const budget = userData.next_meal_budget;
        
        let recommendations = [];
        
        switch (goal) {
            case 'weight_loss':
                recommendations = [
                    "Grilled chicken breast with quinoa and steamed vegetables",
                    "Salmon salad with mixed greens and olive oil dressing",
                    "Greek yogurt with berries and a handful of almonds"
                ];
                break;
            case 'muscle_gain':
                recommendations = [
                    "Chicken and rice bowl with vegetables and avocado",
                    "Lean beef with sweet potato and broccoli",
                    "Protein smoothie with banana, oats, and peanut butter"
                ];
                break;
            case 'strength_gain':
                recommendations = [
                    "Eggs with whole grain toast and fruit",
                    "Turkey and cheese sandwich with vegetables",
                    "Cottage cheese with nuts and honey"
                ];
                break;
            case 'endurance_gain':
                recommendations = [
                    "Oatmeal with banana, nuts, and honey",
                    "Pasta with lean protein and vegetables",
                    "Rice bowl with chicken and mixed vegetables"
                ];
                break;
        }

        // Adjust based on budget
        if (budget < 5) {
            recommendations = [
                "Hard-boiled eggs with whole grain toast",
                "Greek yogurt with banana and nuts",
                "Tuna salad with vegetables"
            ];
        }

        return recommendations.map(meal => ({
            meal: meal,
            nutrition: this.estimateNutrition(meal),
            cost_estimate: {
                estimated_cost: Math.min(budget, 12),
                budget_utilization: Math.round((Math.min(budget, 12) / budget) * 100),
                within_budget: true,
                cost_category: budget < 5 ? 'budget' : budget < 10 ? 'moderate' : 'premium'
            }
        }));
    }

    estimateNutrition(meal) {
        const mealLower = meal.toLowerCase();
        
        let calories = 400, protein = 25, carbs = 35, fats = 15;
        
        if (mealLower.includes('chicken') || mealLower.includes('beef') || mealLower.includes('salmon')) {
            protein += 15;
            calories += 100;
        }
        
        if (mealLower.includes('rice') || mealLower.includes('quinoa') || mealLower.includes('oats')) {
            carbs += 20;
            calories += 80;
        }
        
        if (mealLower.includes('avocado') || mealLower.includes('nuts') || mealLower.includes('olive')) {
            fats += 10;
            calories += 90;
        }
        
        return {
            calories: Math.round(calories),
            protein: Math.round(protein),
            carbs: Math.round(carbs),
            fats: Math.round(fats)
        };
    }

    async getUserData() {
        return new Promise((resolve) => {
            chrome.storage.local.get(['fitnessAssistantData'], (result) => {
                resolve(result.fitnessAssistantData);
            });
        });
    }

    async saveUserData(userData) {
        return new Promise((resolve) => {
            chrome.storage.local.set({ 'fitnessAssistantData': userData }, () => {
                resolve();
            });
        });
    }

    async searchNutritionInfo(query) {
        // Simulate nutrition information search
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    query: query,
                    results: [
                        {
                            food: "Chicken Breast",
                            calories: 165,
                            protein: 31,
                            carbs: 0,
                            fats: 3.6
                        },
                        {
                            food: "Quinoa",
                            calories: 120,
                            protein: 4,
                            carbs: 22,
                            fats: 1.9
                        }
                    ]
                });
            }, 500);
        });
    }

    async analyzeMeal(mealDescription) {
        // Simulate meal analysis
        return new Promise((resolve) => {
            setTimeout(() => {
                const nutrition = this.estimateNutrition(mealDescription);
                resolve({
                    meal: mealDescription,
                    nutrition: nutrition,
                    analysis: "This meal provides a good balance of macronutrients."
                });
            }, 300);
        });
    }

    async getNutritionSummary(days = 7) {
        return new Promise((resolve) => {
            chrome.storage.local.get(['fitnessAssistantData'], (result) => {
                if (result.fitnessAssistantData && result.fitnessAssistantData.result) {
                    const targets = result.fitnessAssistantData.result.nutritional_targets;
                    resolve({
                        daily_targets: targets,
                        weekly_progress: {
                            calories_consumed: Math.round(targets.daily_calories * days * 0.7),
                            protein_consumed: Math.round(targets.daily_protein * days * 0.8),
                            carbs_consumed: Math.round(targets.daily_carbs * days * 0.6),
                            fats_consumed: Math.round(targets.daily_fats * days * 0.9)
                        }
                    });
                } else {
                    resolve(null);
                }
            });
        });
    }

    onUserDataChanged(newData) {
        console.log('User data updated:', newData);
        
        // Trigger any background tasks based on data changes
        if (newData && newData.newValue) {
            this.scheduleReminders(newData.newValue);
        }
    }

    scheduleReminders(userData) {
        // Schedule nutrition reminders based on user preferences
        if (userData.result && userData.result.nutritional_targets && chrome.alarms) {
            try {
                const targets = userData.result.nutritional_targets;
                
                // Set up daily reminders (simplified)
                chrome.alarms.create('dailyNutritionReminder', {
                    delayInMinutes: 60, // 1 hour from now
                    periodInMinutes: 24 * 60 // Every 24 hours
                });
            } catch (error) {
                console.log('Could not schedule reminders:', error);
            }
        }
    }

    setupPeriodicTasks() {
        // Set up periodic tasks
        console.log('Setting up periodic tasks...');
        if (chrome.alarms) {
            try {
                console.log('Creating daily data cleanup alarm...');
                chrome.alarms.create('dailyDataCleanup', {
                    delayInMinutes: 60,
                    periodInMinutes: 24 * 60 // Daily cleanup
                });
                console.log('Daily data cleanup alarm created successfully');

                chrome.alarms.onAlarm.addListener((alarm) => {
                    if (alarm.name === 'dailyDataCleanup') {
                        this.performDataCleanup();
                    } else if (alarm.name === 'dailyNutritionReminder') {
                        this.showNutritionReminder();
                    }
                });
                console.log('Alarm listener added successfully');
            } catch (error) {
                console.log('Alarms not available:', error);
            }
        } else {
            console.log('chrome.alarms not available');
        }
    }

    performDataCleanup() {
        // Clean up old data based on retention policy
        chrome.storage.local.get(['fitnessAssistantSettings'], (result) => {
            const settings = result.fitnessAssistantSettings;
            const retentionDays = settings ? settings.dataRetention : 30;
            
            // Implementation would clean up data older than retentionDays
            console.log(`Performing data cleanup for data older than ${retentionDays} days`);
        });
    }

    showNutritionReminder() {
        // Show notification reminder
        if (chrome.notifications) {
            try {
                chrome.notifications.create({
                    type: 'basic',
                    iconUrl: 'icon48.png',
                    title: 'Fitness Assistant',
                    message: 'Time to log your next meal!'
                });
            } catch (error) {
                console.log('Could not show nutrition reminder:', error);
            }
        }
    }

    showWelcomeNotification() {
        if (chrome.notifications) {
            try {
                chrome.notifications.create({
                    type: 'basic',
                    iconUrl: 'icon48.png',
                    title: 'Welcome to Fitness Assistant!',
                    message: 'Click the extension icon to get started with your personalized nutrition plan.'
                });
            } catch (error) {
                console.log('Could not show welcome notification:', error);
            }
        }
    }

    handleUpdate(previousVersion) {
        console.log(`Extension updated from version ${previousVersion}`);
        // Handle any migration logic for updates
    }

    loadUserData() {
        chrome.storage.local.get(['fitnessAssistantData'], (result) => {
            if (result.fitnessAssistantData) {
                console.log('Loaded user data:', result.fitnessAssistantData);
            }
        });
    }

    analyzeSelectedText(selectedText, tab) {
        // Analyze selected text for nutrition information
        chrome.tabs.sendMessage(tab.id, {
            action: 'analyzeNutrition',
            text: selectedText
        });
    }

    openFitnessAssistant() {
        // Open the fitness assistant in a new tab
        if (chrome.tabs) {
            try {
                chrome.tabs.create({
                    url: chrome.runtime.getURL('index.html'),
                    active: true
                });
            } catch (error) {
                console.log('Could not open fitness assistant:', error);
            }
        }
    }

    async callGeminiAPI(data) {
        try {
            const { formData, apiKey } = data;
            
            // Create the prompt for Gemini
            const bmi = formData.weight / Math.pow(formData.height / 100, 2);
            const prompt = this.createGeminiPrompt(formData, bmi);
            
            // Call Gemini API
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${apiKey}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: prompt
                        }]
                    }],
                    generationConfig: {
                        temperature: 0.7,
                        topK: 40,
                        topP: 0.95,
                        maxOutputTokens: 2048,
                    }
                })
            });

            if (!response.ok) {
                throw new Error(`Gemini API call failed: ${response.status} ${response.statusText}`);
            }

            const result = await response.json();
            const aiResponse = result.candidates[0].content.parts[0].text;
            
            // Parse AI response
            const parsedResult = this.parseGeminiResponse(aiResponse, formData, bmi);
            
            return { success: true, data: parsedResult };
            
        } catch (error) {
            console.error('Gemini API call failed:', error);
            return { success: false, error: error.message };
        }
    }

    async testGeminiAPI(data) {
        try {
            const { apiKey } = data;
            
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${apiKey}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: "Hello, this is a test message. Please respond with 'API key is working' if you can read this."
                        }]
                    }]
                })
            });

            if (response.ok) {
                return { success: true, data: 'API key is working' };
            } else {
                throw new Error(`API test failed: ${response.status} ${response.statusText}`);
            }
            
        } catch (error) {
            console.error('Gemini API test failed:', error);
            return { success: false, error: error.message };
        }
    }

    createGeminiPrompt(formData, bmi) {
        return `
        You are an expert nutritionist and fitness coach. Please provide personalized meal recommendations based on the following user profile:

        USER PROFILE:
        - Age: ${formData.age} years
        - Gender: ${formData.gender}
        - Height: ${formData.height} cm
        - Weight: ${formData.weight} kg
        - BMI: ${Math.round(bmi * 10) / 10}
        - Fitness Goal: ${formData.fitness_goal.replace('_', ' ')}
        - Timeline: ${formData.timeline}
        - Daily Budget: $${formData.daily_budget}
        - Next Meal Budget: $${formData.next_meal_budget}
        - Recent Meals: ${formData.recent_meals || 'No recent meal data provided'}

        Please provide 3 specific meal recommendations that:
        1. Fit within the $${formData.next_meal_budget} budget
        2. Support the ${formData.fitness_goal.replace('_', ' ')} goal
        3. Are practical and easy to prepare
        4. Include specific ingredients and portions

        Format your response as JSON with this structure:
        {
            "meal_suggestions": [
                {
                    "meal": "Detailed meal description",
                    "ingredients": ["ingredient1", "ingredient2", ...],
                    "preparation": "Brief preparation instructions",
                    "estimated_nutrition": {
                        "calories": number,
                        "protein": number,
                        "carbs": number,
                        "fats": number
                    },
                    "estimated_cost": number,
                    "reasoning": "Why this meal is recommended"
                }
            ],
            "overall_reasoning": "Overall strategy and reasoning for these recommendations"
        }
        `;
    }

    parseGeminiResponse(aiResponse, formData, bmi) {
        try {
            // Extract JSON from response
            const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
            if (!jsonMatch) {
                throw new Error('No JSON found in AI response');
            }
            
            const aiData = JSON.parse(jsonMatch[0]);
            
            // Calculate nutritional targets
            const targets = this.calculateNutritionalTargets(formData);
            
            // Convert to standard format
            const recommendations = aiData.meal_suggestions.map(meal => ({
                meal: meal.meal,
                nutrition: meal.estimated_nutrition,
                cost_estimate: {
                    estimated_cost: meal.estimated_cost,
                    budget_utilization: Math.round((meal.estimated_cost / formData.next_meal_budget) * 100),
                    within_budget: meal.estimated_cost <= formData.next_meal_budget,
                    cost_category: meal.estimated_cost > 10 ? 'premium' : meal.estimated_cost > 5 ? 'moderate' : 'budget'
                },
                ai_enhanced: true,
                reasoning: meal.reasoning,
                ingredients: meal.ingredients,
                preparation: meal.preparation
            }));

            return {
                user_profile: {
                    ...formData,
                    bmi: Math.round(bmi * 10) / 10
                },
                nutritional_targets: targets,
                recommendations: recommendations,
                reasoning: aiData.overall_reasoning,
                confidence_score: 0.95,
                ai_enhanced: true
            };
            
        } catch (error) {
            console.error('Error parsing Gemini response:', error);
            throw error;
        }
    }

    calculateNutritionalTargets(formData) {
        let targetCalories, targetProtein, targetCarbs, targetFats;
        
        if (formData.gender === 'male') {
            const bmr = 10 * formData.weight + 6.25 * formData.height - 5 * formData.age + 5;
            targetCalories = bmr * 1.55;
        } else {
            const bmr = 10 * formData.weight + 6.25 * formData.height - 5 * formData.age - 161;
            targetCalories = bmr * 1.55;
        }

        switch (formData.fitness_goal) {
            case 'weight_loss':
                targetCalories -= 400;
                targetProtein = formData.weight * 2.0;
                targetCarbs = (targetCalories * 0.35) / 4;
                targetFats = (targetCalories * 0.25) / 9;
                break;
            case 'muscle_gain':
                targetCalories += 300;
                targetProtein = formData.weight * 2.4;
                targetCarbs = (targetCalories * 0.40) / 4;
                targetFats = (targetCalories * 0.25) / 9;
                break;
            case 'strength_gain':
                targetProtein = formData.weight * 2.0;
                targetCarbs = (targetCalories * 0.45) / 4;
                targetFats = (targetCalories * 0.20) / 9;
                break;
            case 'endurance_gain':
                targetProtein = formData.weight * 1.4;
                targetCarbs = (targetCalories * 0.55) / 4;
                targetFats = (targetCalories * 0.25) / 9;
                break;
        }

        return {
            daily_calories: Math.round(targetCalories),
            daily_protein: Math.round(targetProtein),
            daily_carbs: Math.round(targetCarbs),
            daily_fats: Math.round(targetFats),
            per_meal_calories: Math.round(targetCalories / 4),
            per_meal_protein: Math.round(targetProtein / 4),
            per_meal_carbs: Math.round(targetCarbs / 4),
            per_meal_fats: Math.round(targetFats / 4)
        };
    }
}

// Initialize the background service worker
try {
    console.log('Initializing Fitness Assistant Background Service Worker...');
    const fitnessAssistantBackground = new FitnessAssistantBackground();
    console.log('Fitness Assistant Background Service Worker initialized successfully');
} catch (error) {
    console.error('Failed to initialize Fitness Assistant Background Service Worker:', error);
    console.error('Error stack:', error.stack);
}
