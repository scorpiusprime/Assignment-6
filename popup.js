/**
 * Popup JavaScript for Fitness & Nutrition Assistant Chrome Extension
 * Handles UI interactions and communicates with the PMDA backend
 */

// Check if we're running in a Chrome extension context
if (typeof chrome === 'undefined' || !chrome.runtime) {
    console.error('This script must run in a Chrome extension context');
    // Show error message to user
    document.addEventListener('DOMContentLoaded', () => {
        const container = document.querySelector('.container');
        if (container) {
            container.innerHTML = `
                <div style="text-align: center; padding: 40px; color: #e53e3e;">
                    <h2>❌ Extension Context Error</h2>
                    <p>This page must be opened through the Chrome extension.</p>
                    <p>Please click the extension icon in your browser toolbar.</p>
                </div>
            `;
        }
    });
} else {
    console.log('Chrome extension context detected');
}

class FitnessAssistant {
    constructor() {
        this.currentTab = 'input';
        this.userData = null;
        this.settings = null;
        this.currentUser = null;
        this.savedProfiles = {};
        this.init();
    }

    init() {
        try {
            this.setupEventListeners();
            this.loadStoredData();
            this.loadSavedProfiles();
            this.clearRecommendations();
            
            // Test tab switching on load
            console.log('Available tabs:', document.querySelectorAll('.tab').length);
            console.log('Available tab content:', document.querySelectorAll('.tab-content').length);
            
            // Debug tab elements
            document.querySelectorAll('.tab').forEach((tab, index) => {
                console.log(`Tab ${index}:`, tab.textContent, tab.id);
            });
            
            document.querySelectorAll('.tab-content').forEach((content, index) => {
                console.log(`Tab content ${index}:`, content.id, content.classList.contains('active'));
            });
            this.updateUI();
        } catch (error) {
            console.error('Error initializing Fitness Assistant UI:', error);
        }
    }

    setupEventListeners() {
        // Generate button click
        const generateBtn = document.getElementById('generate-btn');
        if (generateBtn) {
            console.log('Setting up generate button event listener...');
            generateBtn.addEventListener('click', (e) => {
                console.log('Generate button clicked');
                e.preventDefault();
                e.stopPropagation();
                console.log('Button click handled');
                this.handleFormSubmission();
            });
        } else {
            console.error('Generate button not found!');
        }
        
        // Form submission (as backup)
        const fitnessForm = document.getElementById('fitness-form');
        if (fitnessForm) {
            console.log('Setting up form event listener as backup...');
            fitnessForm.addEventListener('submit', (e) => {
                console.log('Form submit event triggered (backup)');
                e.preventDefault();
                e.stopPropagation();
                console.log('Default form submission prevented');
                this.handleFormSubmission();
            });
        } else {
            console.error('Fitness form not found!');
        }

        // Settings form submission
        document.getElementById('settings-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSettingsSubmission();
        });

        // Test API key button
        const testApiBtn = document.getElementById('test-api-key-btn');
        if (testApiBtn) {
            testApiBtn.addEventListener('click', () => {
                this.testApiKey();
            });
        }

        // Profile management
        const loadProfileBtn = document.getElementById('load-profile-btn');
        if (loadProfileBtn) {
            loadProfileBtn.addEventListener('click', () => this.loadProfile());
        }

        const saveProfileBtn = document.getElementById('save-profile-btn');
        if (saveProfileBtn) {
            saveProfileBtn.addEventListener('click', () => this.saveProfile());
        }

        const deleteProfileBtn = document.getElementById('delete-profile-btn');
        if (deleteProfileBtn) {
            deleteProfileBtn.addEventListener('click', () => this.deleteProfile());
        }

        // Tab switching
        document.querySelectorAll('.tab').forEach((tab, index) => {
            tab.addEventListener('click', (e) => {
                let tabName = e.target.textContent.toLowerCase().trim();
                // Remove emojis and normalize tab names
                tabName = tabName.replace(/[📝📊⚙️]/g, '').trim();
                console.log('Tab clicked:', tabName, 'Index:', index);
                this.switchTab(tabName);
            });
        });

        // Input validation
        this.setupInputValidation();
    }

    setupInputValidation() {
        const inputs = document.querySelectorAll('input[type="number"]');
        inputs.forEach(input => {
            input.addEventListener('input', () => {
                this.validateInput(input);
            });
        });
    }

    validateInput(input) {
        const value = parseFloat(input.value);
        const min = parseFloat(input.min);
        const max = parseFloat(input.max);

        if (value < min || value > max) {
            input.style.borderColor = '#e53e3e';
            input.title = `Value must be between ${min} and ${max}`;
        } else {
            input.style.borderColor = '#e2e8f0';
            input.title = '';
        }
    }

    switchTab(tabName) {
        console.log('Switching to tab:', tabName);
        
        // Update tab appearance
        document.querySelectorAll('.tab').forEach(tab => {
            tab.classList.remove('active');
        });
        
        // Find and activate the clicked tab
        const tabs = document.querySelectorAll('.tab');
        tabs.forEach(tab => {
            let tabText = tab.textContent.toLowerCase().trim();
            tabText = tabText.replace(/[📝📊⚙️]/g, '').trim();
            if (tabText === tabName) {
                tab.classList.add('active');
            }
        });

        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        
        const targetTab = document.getElementById(`${tabName}-tab`);
        if (targetTab) {
            targetTab.classList.add('active');
            console.log('Tab content activated:', targetTab.id);
            console.log('Tab content visibility:', targetTab.style.display, targetTab.classList.contains('active'));
        } else {
            console.error('Target tab not found:', `${tabName}-tab`);
        }

        this.currentTab = tabName;

        if (tabName === 'tracker') {
            this.loadTrackerData();
        } else if (tabName === 'settings') {
            this.loadSettingsData();
        }
    }

    async handleFormSubmission() {
        console.log('=== FORM SUBMISSION STARTED ===');
        try {
            this.showLoading(true);
            this.hideError();

            console.log('Collecting form data...');
            const formData = this.collectFormData();
            console.log('Form data collected:', formData);
            
            console.log('Validating form data...');
            this.validateFormData(formData);
            console.log('Form data validated successfully');

            console.log('Processing through PMDA...');
            // Process through PMDA architecture
            const result = await this.processThroughPMDA(formData);
            console.log('PMDA Result:', result);
            
            console.log('Displaying results...');
            this.displayResults(result);
            
            console.log('Storing user data...');
            this.storeUserData(formData, result);
            console.log('Form submission completed successfully');

        } catch (error) {
            console.error('Form submission error:', error);
            console.error('Error message:', error.message);
            this.showError(error.message);
        } finally {
            this.showLoading(false);
        }
    }

    collectFormData() {
        const form = document.getElementById('fitness-form');
        const formData = new FormData(form);
        
        return {
            age: parseInt(formData.get('age')),
            gender: formData.get('gender'),
            height: parseFloat(formData.get('height')),
            weight: parseFloat(formData.get('weight')),
            fitness_goal: formData.get('fitness_goal'),
            timeline: formData.get('timeline'),
            recent_meals: formData.get('recent_meals'),
            daily_budget: parseFloat(formData.get('daily_budget')),
            next_meal_budget: parseFloat(formData.get('next_meal_budget')),
            gemini_api_key: formData.get('gemini_api_key')
        };
    }

    validateFormData(data) {
        const required = ['age', 'gender', 'height', 'weight', 'fitness_goal', 'timeline', 'daily_budget', 'next_meal_budget'];
        
        for (const field of required) {
            if (!data[field] || data[field] === '') {
                throw new Error(`Please fill in the ${field.replace('_', ' ')} field`);
            }
        }

        if (data.age < 1 || data.age > 120) {
            throw new Error('Age must be between 1 and 120');
        }

        if (data.height < 100 || data.height > 250) {
            throw new Error('Height must be between 100 and 250 cm');
        }

        if (data.weight < 30 || data.weight > 300) {
            throw new Error('Weight must be between 30 and 300 kg');
        }

        if (data.daily_budget < 0 || data.next_meal_budget < 0) {
            throw new Error('Budget values must be positive');
        }

        if (data.next_meal_budget > data.daily_budget) {
            throw new Error('Next meal budget cannot exceed daily budget');
        }
        
        // Validate budget ranges for Indian context
        if (data.daily_budget < 50) {
            throw new Error('Daily budget should be at least ₹50 for proper nutrition');
        }
        if (data.next_meal_budget < 20) {
            throw new Error('Next meal budget should be at least ₹20 for a proper meal');
        }
    }

    async processThroughPMDA(formData) {
        console.log('=== PROCESSING THROUGH PMDA ===');
        console.log('Form data received:', formData);
        
        try {
            // Check if Gemini API key is available from settings or environment
            console.log('Getting settings...');
            const settings = await this.getSettings();
            console.log('Settings retrieved:', settings);
            
            const geminiApiKey = settings?.gemini_api_key;
            console.log('Gemini API key available:', !!geminiApiKey);
            
            // Check if we should use AI enhancement
            const shouldUseAI = geminiApiKey && settings?.ai_mode === 'enhanced';
            console.log('Should use AI:', shouldUseAI);
            
            if (shouldUseAI) {
                console.log('Using AI-enhanced processing...');
                // Use AI-enhanced processing
                return this.processWithGeminiAI(formData, geminiApiKey);
            } else {
                console.log('Using basic processing (simulation)...');
                // Use basic processing (will check for .env file in backend)
                return new Promise((resolve) => {
                    setTimeout(() => {
                        console.log('Simulating PMDA processing...');
                        const result = this.simulatePMDAProcessing(formData);
                        console.log('Simulation result:', result);
                        resolve(result);
                    }, 2000);
                });
            }
        } catch (error) {
            console.error('Error in processThroughPMDA:', error);
            throw error;
        }
    }

    simulatePMDAProcessing(formData) {
        console.log('=== SIMULATING PMDA PROCESSING ===');
        console.log('Form data for simulation:', formData);
        
        try {
            // This simulates the PMDA architecture processing
            const bmi = formData.weight / Math.pow(formData.height / 100, 2);
            console.log('Calculated BMI:', bmi);
        
        // Calculate nutritional targets
        let targetCalories, targetProtein, targetCarbs, targetFats;
        
        if (formData.gender === 'male') {
            const bmr = 10 * formData.weight + 6.25 * formData.height - 5 * formData.age + 5;
            targetCalories = bmr * 1.55; // Activity factor
        } else {
            const bmr = 10 * formData.weight + 6.25 * formData.height - 5 * formData.age - 161;
            targetCalories = bmr * 1.55;
        }

        // Adjust based on goal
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

        // Generate meal recommendations based on goal and budget
        const recommendations = this.generateMealRecommendations(formData, targetCalories, targetProtein);

        return {
            user_profile: {
                ...formData,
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
            recommendations: recommendations,
            reasoning: this.generateReasoning(formData, targetCalories),
            confidence_score: 0.85
        };
        
        console.log('Simulation completed successfully:', result);
        return result;
        
        } catch (error) {
            console.error('Error in simulatePMDAProcessing:', error);
            throw error;
        }
    }

    generateMealRecommendations(formData, targetCalories, targetProtein) {
        const goal = formData.fitness_goal;
        const budget = formData.next_meal_budget;
        
        let baseRecommendations = [];
        
        switch (goal) {
            case 'weight_loss':
                baseRecommendations = [
                    {
                        meal: "Dal tadka with jeera rice and cucumber raita",
                        ingredients: ["Toor dal", "Jeera rice", "Cucumber", "Curd", "Cumin seeds", "Turmeric", "Green chilies", "Coriander leaves"],
                        nutrition: { calories: 350, protein: 15, carbs: 62, fats: 6 }
                    },
                    {
                        meal: "Grilled fish curry with steamed rice and salad",
                        ingredients: ["Fish fillet", "Rice", "Onion", "Tomato", "Coconut milk", "Curry leaves", "Turmeric", "Red chili powder", "Mixed vegetables"],
                        nutrition: { calories: 320, protein: 28, carbs: 35, fats: 8 }
                    },
                    {
                        meal: "Moong dal khichdi with curd and pickle",
                        ingredients: ["Moong dal", "Rice", "Ghee", "Cumin seeds", "Turmeric", "Curd", "Pickle", "Green chilies"],
                        nutrition: { calories: 280, protein: 12, carbs: 45, fats: 4 }
                    }
                ];
                break;
            case 'muscle_gain':
                baseRecommendations = [
                    {
                        meal: "Chicken curry with roti and dal",
                        ingredients: ["Chicken", "Wheat flour roti", "Toor dal", "Onion", "Tomato", "Ginger-garlic paste", "Garam masala", "Turmeric", "Red chili powder"],
                        nutrition: { calories: 480, protein: 35, carbs: 45, fats: 18 }
                    },
                    {
                        meal: "Paneer butter masala with naan and raita",
                        ingredients: ["Paneer", "All-purpose flour naan", "Onion", "Tomato", "Cashews", "Cream", "Butter", "Garam masala", "Curd", "Cucumber"],
                        nutrition: { calories: 520, protein: 22, carbs: 55, fats: 25 }
                    },
                    {
                        meal: "Rajma chawal with salad and lassi",
                        ingredients: ["Kidney beans", "Rice", "Onion", "Tomato", "Ginger-garlic paste", "Cumin seeds", "Mixed vegetables", "Curd", "Milk"],
                        nutrition: { calories: 450, protein: 18, carbs: 65, fats: 8 }
                    }
                ];
                break;
            case 'strength_gain':
                baseRecommendations = [
                    {
                        meal: "Egg curry with paratha and curd",
                        ingredients: ["Eggs", "Wheat flour paratha", "Onion", "Tomato", "Ginger-garlic paste", "Turmeric", "Red chili powder", "Curd", "Cumin seeds"],
                        nutrition: { calories: 420, protein: 20, carbs: 35, fats: 22 }
                    },
                    {
                        meal: "Chicken biryani with raita and salad",
                        ingredients: ["Chicken", "Basmati rice", "Onion", "Yogurt", "Saffron", "Garam masala", "Mint leaves", "Cucumber", "Mixed vegetables"],
                        nutrition: { calories: 580, protein: 32, carbs: 68, fats: 18 }
                    },
                    {
                        meal: "Aloo paratha with curd and pickle",
                        ingredients: ["Wheat flour", "Potatoes", "Onion", "Green chilies", "Cumin seeds", "Curd", "Pickle", "Ghee"],
                        nutrition: { calories: 380, protein: 12, carbs: 55, fats: 12 }
                    }
                ];
                break;
            case 'endurance_gain':
                baseRecommendations = [
                    {
                        meal: "Poha with peanuts and tea",
                        ingredients: ["Flattened rice", "Peanuts", "Onion", "Green chilies", "Turmeric", "Mustard seeds", "Curry leaves", "Tea leaves", "Milk"],
                        nutrition: { calories: 320, protein: 8, carbs: 55, fats: 8 }
                    },
                    {
                        meal: "Upma with coconut chutney",
                        ingredients: ["Semolina", "Onion", "Green chilies", "Mustard seeds", "Curry leaves", "Coconut", "Coriander leaves", "Ginger"],
                        nutrition: { calories: 280, protein: 6, carbs: 48, fats: 6 }
                    },
                    {
                        meal: "Dosa with sambar and coconut chutney",
                        ingredients: ["Rice flour", "Urad dal", "Sambar vegetables", "Coconut", "Green chilies", "Tamarind", "Mustard seeds", "Curry leaves"],
                        nutrition: { calories: 350, protein: 10, carbs: 58, fats: 8 }
                    }
                ];
                break;
        }

        // Adjust based on budget
        if (budget < 50) {
            baseRecommendations = [
                {
                    meal: "Dal chawal with pickle and papad",
                    ingredients: ["Toor dal", "Rice", "Onion", "Tomato", "Turmeric", "Pickle", "Papad", "Cumin seeds"],
                    nutrition: { calories: 300, protein: 12, carbs: 55, fats: 4 }
                },
                {
                    meal: "Aloo sabzi with roti and curd",
                    ingredients: ["Potatoes", "Wheat flour roti", "Onion", "Green chilies", "Turmeric", "Curd", "Cumin seeds", "Coriander leaves"],
                    nutrition: { calories: 280, protein: 8, carbs: 45, fats: 6 }
                },
                {
                    meal: "Khichdi with curd and pickle",
                    ingredients: ["Rice", "Moong dal", "Ghee", "Cumin seeds", "Turmeric", "Curd", "Pickle", "Green chilies"],
                    nutrition: { calories: 250, protein: 10, carbs: 40, fats: 3 }
                }
            ];
        }

        return baseRecommendations.map(meal => ({
            meal: this.generateMealNameFromIngredients(meal.ingredients),
            ingredients: meal.ingredients,
            nutrition: meal.nutrition,
            cost_estimate: {
                estimated_cost: Math.min(budget, 120),  // Cap at ₹120
                budget_utilization: Math.round((Math.min(budget, 120) / budget) * 100),
                within_budget: true,
                cost_category: budget < 50 ? 'budget' : budget < 100 ? 'moderate' : 'premium'  // ₹50, ₹100 thresholds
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

    generateReasoning(formData, targetCalories) {
        const goal = formData.fitness_goal.replace('_', ' ');
        const budget = formData.next_meal_budget;
        
        return `Based on your ${goal} goal, I've selected meals that provide optimal nutrition for your target of ${Math.round(targetCalories)} daily calories. With a budget of $${budget}, these recommendations offer excellent value while supporting your fitness objectives.`;
    }

    async processWithGeminiAI(formData, apiKey) {
        try {
            // Check if chrome.runtime is available
            if (!chrome.runtime || !chrome.runtime.sendMessage) {
                throw new Error('Chrome runtime not available');
            }

            // Send request to background script to handle API call
            const response = await chrome.runtime.sendMessage({
                action: 'callGeminiAPI',
                data: {
                    formData: formData,
                    apiKey: apiKey
                }
            });

            if (response && response.success) {
                return response.data;
            } else {
                throw new Error(response?.error || 'Gemini API call failed');
            }
            
        } catch (error) {
            console.error('Gemini AI processing failed:', error);
            // Fallback to basic processing
            return this.simulatePMDAProcessing(formData);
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
                    cost_category: meal.estimated_cost > 100 ? 'premium' : meal.estimated_cost > 50 ? 'moderate' : 'budget'  // ₹100, ₹50 thresholds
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
            // Fallback to basic processing
            return this.simulatePMDAProcessing(formData);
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

    async getSettings() {
        return new Promise((resolve) => {
            if (!chrome.storage || !chrome.storage.local) {
                console.error('Chrome storage not available');
                resolve(null);
                return;
            }
            
            chrome.storage.local.get(['fitnessAssistantSettings'], (result) => {
                resolve(result.fitnessAssistantSettings);
            });
        });
    }

    displayResults(result) {
        const resultsDiv = document.getElementById('results');
        const mealRecommendationsDiv = document.getElementById('meal-recommendations');
        const nutritionSummaryDiv = document.getElementById('nutrition-summary');
        const progressChartDiv = document.getElementById('progress-chart');
        
        // Check if elements exist
        if (!resultsDiv) {
            console.error('Results div not found');
            console.log('Available divs with "results":', document.querySelectorAll('[id*="results"]'));
            return;
        }
        if (!mealRecommendationsDiv) {
            console.error('Meal recommendations div not found');
            console.log('Available divs with "meal":', document.querySelectorAll('[id*="meal"]'));
            console.log('All divs:', document.querySelectorAll('div'));
            
            // Try to create the div if it doesn't exist
            if (resultsDiv) {
                console.log('Creating meal-recommendations div...');
                const newDiv = document.createElement('div');
                newDiv.id = 'meal-recommendations';
                resultsDiv.appendChild(newDiv);
                console.log('Created meal-recommendations div');
            } else {
                console.error('Cannot create meal-recommendations div - results div also not found');
                return;
            }
        }
        
        // Show results div - be more aggressive
        resultsDiv.classList.remove('hidden');
        resultsDiv.style.display = 'block';
        resultsDiv.style.visibility = 'visible';
        resultsDiv.style.opacity = '1';
        console.log('Results div visibility:', resultsDiv.style.display, resultsDiv.classList.contains('hidden'));
        
        // Ensure loading is hidden
        this.showLoading(false);
        
        // Get the meal recommendations div (either existing or newly created)
        const finalMealDiv = document.getElementById('meal-recommendations');
        if (!finalMealDiv) {
            console.error('Still cannot find meal-recommendations div after creation attempt');
            return;
        }
        
        // Force show results immediately
        finalMealDiv.innerHTML = '<p style="color: green; font-weight: bold;">Loading recommendations...</p>';
        
        // Test message removed - results div is working properly
        
        // Debug: Log the result structure
        console.log('DisplayResults - Full result:', result);
        console.log('DisplayResults - Recommendations:', result.recommendations);
        
        // Handle different result structures
        let recommendations = [];
        if (result.recommendations && Array.isArray(result.recommendations)) {
            recommendations = result.recommendations;
        } else if (result.recommendations && result.recommendations.meal_suggestions) {
            recommendations = result.recommendations.meal_suggestions;
        } else if (result.meal_recommendations) {
            recommendations = result.meal_recommendations;
        } else {
            console.error('No recommendations found in result:', result);
            // Show fallback recommendations with generated names
            const fallbackIngredients = [
                ["Toor dal", "Jeera rice", "Cucumber", "Curd", "Cumin seeds", "Turmeric", "Green chilies", "Coriander leaves"],
                ["Chicken", "Wheat flour roti", "Toor dal", "Onion", "Tomato", "Ginger-garlic paste", "Garam masala", "Turmeric"],
                ["Paneer", "Spinach", "Wheat flour roti", "Onion", "Tomato", "Ginger-garlic paste", "Mixed vegetables", "Turmeric"]
            ];
            
            recommendations = fallbackIngredients.map(ingredients => ({
                meal: this.generateMealNameFromIngredients(ingredients),
                ingredients: ingredients,
                cost_estimate: { cost_category: 'moderate', estimated_cost: 60 }
            }));
        }
        
        // Ensure all recommendations have proper structure
        recommendations = recommendations.map(meal => {
            if (typeof meal === 'string') {
                return { meal: meal, cost_estimate: { cost_category: 'moderate', estimated_cost: 50 } };
            }
            return meal;
        });

        // Display meal recommendations
        finalMealDiv.innerHTML = '';
        
        // Add macro nutrient summary
        this.addMacroNutrientSummary(finalMealDiv, result);
        
        // Add AI enhancement indicator
        if (result.ai_enhanced) {
            const aiIndicator = document.createElement('div');
            aiIndicator.style.cssText = `
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 10px;
                border-radius: 8px;
                margin-bottom: 15px;
                text-align: center;
                font-weight: 600;
            `;
            aiIndicator.innerHTML = '🤖 AI-Enhanced Recommendations';
            finalMealDiv.appendChild(aiIndicator);
        }
        
        console.log('Processing recommendations:', recommendations.length);
        recommendations.forEach((rec, index) => {
            console.log(`Processing recommendation ${index + 1}:`, rec);
            console.log(`Meal name: ${rec.meal}`);
            console.log(`Ingredients: ${rec.ingredients ? rec.ingredients.join(', ') : 'No ingredients'}`);
            const mealDiv = document.createElement('div');
            mealDiv.className = 'meal-recommendation';
            
            let mealContent = `
                <h4>Option ${index + 1}</h4>
                <p><strong>${rec.meal}</strong></p>
                <p><em>${rec.cost_estimate ? rec.cost_estimate.cost_category + ' option - ₹' + rec.cost_estimate.estimated_cost : 'Moderate option - ₹50'}</em></p>
            `;
            
            // Add recommendation message
            let recommendationMessage = '';
            if (result.recommendation_message) {
                recommendationMessage = result.recommendation_message;
            } else {
                // Generate recommendation based on fitness goal
                const goal = result.user_profile?.fitness_goal || 'general';
                switch (goal) {
                    case 'weight_loss':
                        recommendationMessage = 'High calorie deficit - need substantial Indian meal with rice/roti and protein';
                        break;
                    case 'muscle_gain':
                        recommendationMessage = 'High protein deficit - focus on dal, paneer, chicken, or fish curry';
                        break;
                    case 'strength_gain':
                        recommendationMessage = 'High carb deficit - add rice, roti, or paratha to your meal';
                        break;
                    case 'endurance_gain':
                        recommendationMessage = 'High fat deficit - add ghee, oil, or nuts to your meal';
                        break;
                    default:
                        recommendationMessage = 'Nutritional needs are well balanced - maintain current eating pattern';
                }
            }
            
            const messageDiv = this.addRecommendationMessage(rec.meal, recommendationMessage);
            mealDiv.appendChild(messageDiv);
            
            // Add ingredients if available
            if (rec.ingredients && rec.ingredients.length > 0) {
                mealContent += `<p><strong>Ingredients:</strong> ${rec.ingredients.join(', ')}</p>`;
            }
            
            // Add AI-enhanced features if available
            if (rec.ai_enhanced) {
                if (rec.preparation) {
                    mealContent += `<p><strong>Preparation:</strong> ${rec.preparation}</p>`;
                }
                if (rec.reasoning) {
                    mealContent += `<p><strong>Why this meal:</strong> ${rec.reasoning}</p>`;
                }
            }
            
            mealDiv.innerHTML = mealContent;
            finalMealDiv.appendChild(mealDiv);
            console.log(`Added meal div ${index + 1} to DOM`);
        });
        
        console.log('Final mealRecommendationsDiv children:', finalMealDiv.children.length);
        
        // Force visibility test
        if (finalMealDiv.children.length === 0) {
            console.error('No meal recommendations were added to DOM!');
            // Add a simple test recommendation
            const testDiv = document.createElement('div');
            testDiv.className = 'meal-recommendation';
            testDiv.innerHTML = `
                <h4>Test Option</h4>
                <p><strong>Dal tadka with jeera rice and cucumber raita</strong></p>
                <p><em>Budget option - ₹40</em></p>
            `;
            finalMealDiv.appendChild(testDiv);
            console.log('Added test recommendation');
        } else {
            console.log('Meal recommendations successfully added to DOM');
        }
        
        // Final check - ensure something is always visible
        setTimeout(() => {
            if (finalMealDiv.children.length === 0) {
                console.error('Still no content after timeout - forcing display');
                const fallbackIngredients = ["Mixed vegetables", "Wheat flour roti", "Onion", "Tomato", "Ginger-garlic paste", "Turmeric", "Cumin seeds", "Coriander leaves"];
                const fallbackMealName = this.generateMealNameFromIngredients(fallbackIngredients);
                finalMealDiv.innerHTML = `
                    <div class="meal-recommendation">
                        <h4>Fallback Option</h4>
                        <p><strong>${fallbackMealName}</strong></p>
                        <p><strong>Ingredients:</strong> ${fallbackIngredients.join(', ')}</p>
                        <p><em>Moderate option - ₹60</em></p>
                        <p style="color: orange;">⚠️ Using fallback recommendations</p>
                    </div>
                `;
            }
        }, 100);

        // Display nutrition summary
        if (nutritionSummaryDiv && result.nutritional_targets) {
            const targets = result.nutritional_targets;
            nutritionSummaryDiv.innerHTML = `
            <div class="nutrition-summary">
                <div class="nutrition-item">
                    <div class="value">${targets.per_meal_calories}</div>
                    <div class="label">Calories</div>
                </div>
                <div class="nutrition-item">
                    <div class="value">${targets.per_meal_protein}g</div>
                    <div class="label">Protein</div>
                </div>
                <div class="nutrition-item">
                    <div class="value">${targets.per_meal_carbs}g</div>
                    <div class="label">Carbs</div>
                </div>
                <div class="nutrition-item">
                    <div class="value">${targets.per_meal_fats}g</div>
                    <div class="label">Fats</div>
                </div>
            </div>
        `;
        } else {
            console.log('Nutrition summary div not found or no nutritional targets');
        }

        // Display progress chart
        if (progressChartDiv) {
            progressChartDiv.innerHTML = `
            <div class="progress-chart">
                <h4>Daily Macro Targets</h4>
                <div class="progress-bar">
                    <div class="progress-fill progress-protein" style="width: 60%"></div>
                </div>
                <p>Protein: ${targets.daily_protein}g (60% of target)</p>
                
                <div class="progress-bar">
                    <div class="progress-fill progress-carbs" style="width: 45%"></div>
                </div>
                <p>Carbs: ${targets.daily_carbs}g (45% of target)</p>
                
                <div class="progress-bar">
                    <div class="progress-fill progress-fats" style="width: 30%"></div>
                </div>
                <p>Fats: ${targets.daily_fats}g (30% of target)</p>
            </div>
        `;
        } else {
            console.log('Progress chart div not found');
        }

        resultsDiv.classList.remove('hidden');
    }

    loadTrackerData() {
        console.log('=== LOADING TRACKER DATA ===');
        const trackerContent = document.getElementById('tracker-content');
        console.log('Tracker content element:', trackerContent);
        
        // Always try to load from storage first
        this.loadStoredDataForTracker();
    }
    
    loadStoredDataForTracker() {
        if (!chrome.storage || !chrome.storage.local) {
            console.error('Chrome storage not available');
            this.displayTrackerContent();
            return;
        }
        
        chrome.storage.local.get(['fitnessAssistantData'], (result) => {
            console.log('Storage retrieval result:', result);
            if (result.fitnessAssistantData) {
                this.userData = result.fitnessAssistantData;
                console.log('Loaded user data from storage:', this.userData);
                console.log('Data has result:', !!(this.userData && this.userData.result));
                console.log('Data has nutritional_targets:', !!(this.userData && this.userData.result && this.userData.result.nutritional_targets));
                console.log('Data has user_profile:', !!(this.userData && this.userData.result && this.userData.result.user_profile));
            } else {
                console.log('No fitnessAssistantData found in storage');
            }
            this.displayTrackerContent();
        });
    }
    
    displayTrackerContent() {
        const trackerContent = document.getElementById('tracker-content');
        console.log('=== DISPLAYING TRACKER CONTENT ===');
        console.log('User data available:', !!this.userData);
        console.log('Result data available:', !!(this.userData && this.userData.result));
        
        // Always show something - even if it's just a test
        if (this.userData && this.userData.result) {
            console.log('User data found, loading with data');
            console.log('Full userData structure:', JSON.stringify(this.userData, null, 2));
            console.log('Result keys:', Object.keys(this.userData.result));
            
            // Try different possible structures for the data
            let summary = this.userData.result.nutritional_targets;
            let profile = this.userData.result.user_profile;
            
            // If not found at top level, try nested structures
            if (!summary && this.userData.result.response) {
                summary = this.userData.result.response.nutritional_targets;
                profile = this.userData.result.response.user_profile;
            }
            
            console.log('Found summary:', summary);
            console.log('Found profile:', profile);
            
            if (summary && profile) {
                console.log('Using summary:', summary);
                console.log('Using profile:', profile);
                trackerContent.innerHTML = `
                <div class="tracker-grid">
                    <div class="tracker-card">
                        <h4>📊 Your Daily Targets</h4>
                        <div class="nutrition-summary">
                            <div class="nutrition-item">
                                <div class="value">${summary.daily_calories}</div>
                                <div class="label">Daily Calories</div>
                            </div>
                            <div class="nutrition-item">
                                <div class="value">${summary.daily_protein}g</div>
                                <div class="label">Daily Protein</div>
                            </div>
                            <div class="nutrition-item">
                                <div class="value">${summary.daily_carbs}g</div>
                                <div class="label">Daily Carbs</div>
                            </div>
                            <div class="nutrition-item">
                                <div class="value">${summary.daily_fats}g</div>
                                <div class="label">Daily Fats</div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="tracker-card">
                        <h4>🎯 Your Goals</h4>
                        <p><strong>Fitness Goal:</strong> ${profile.fitness_goal.replace('_', ' ')}</p>
                        <p><strong>Timeline:</strong> ${profile.timeline}</p>
                        <p><strong>Daily Budget:</strong> ₹${profile.daily_budget}</p>
                        <p><strong>Next Meal Budget:</strong> ₹${profile.next_meal_budget}</p>
                    </div>
                </div>
                
                <div class="progress-chart">
                    <h4>📈 Progress Tracking</h4>
                    <p>Track your meals to see progress towards your daily targets.</p>
                    <p><em>Complete your first meal recommendation to start tracking your nutrition progress!</em></p>
                </div>
            `;
            } else {
                console.log('Summary or profile data not available, showing fallback');
                trackerContent.innerHTML = `
                    <div style="text-align: center; padding: 40px;">
                        <h3>📊 Nutrition Tracker</h3>
                        <p>Data structure not recognized. Please generate new recommendations.</p>
                        <p><em>Go to the Input tab, fill out your fitness profile, and generate your first meal recommendations to start tracking!</em></p>
                    </div>
                `;
            }
        } else if (this.userData) {
            console.log('No result data found, showing basic info');
            // Show basic info from form data if available
            if (this.userData.formData) {
                const formData = this.userData.formData;
                trackerContent.innerHTML = `
                        <div style="text-align: center; padding: 40px;">
                            <h3>📊 Nutrition Tracker</h3>
                            <p><strong>Profile:</strong> ${formData.name || 'User'}</p>
                            <p><strong>Goal:</strong> ${formData.fitness_goal || 'General fitness'}</p>
                            <p><strong>Budget:</strong> ₹${formData.daily_budget || 200} daily</p>
                            <p><em>Generate recommendations to see detailed nutrition targets.</em></p>
                    </div>
                `;
            } else {
                trackerContent.innerHTML = `
                        <div style="text-align: center; padding: 40px;">
                            <h3>📊 Nutrition Tracker</h3>
                            <p>No data available. Please generate recommendations first.</p>
                            <button onclick="app.testDataStorage()" style="margin-top: 20px; padding: 10px 20px; background: #007bff; color: white; border: none; border-radius: 5px; cursor: pointer;">
                                Test Data Storage
                            </button>
                    </div>
                `;
            }
        } else {
            console.log('No user data found, loading default content');
            trackerContent.innerHTML = `
                <div style="text-align: center; padding: 40px;">
                    <h3>📊 Nutrition Tracker</h3>
                    <p>Complete your first recommendation to see your nutrition tracking data.</p>
                    <p><em>Go to the Input tab, fill out your fitness profile, and generate your first meal recommendations to start tracking!</em></p>
                    <button onclick="app.testDataStorage()" style="margin-top: 20px; padding: 10px 20px; background: #007bff; color: white; border: none; border-radius: 5px; cursor: pointer;">
                        Test Data Storage
                    </button>
                </div>
            `;
        }
        console.log('Tracker content loaded successfully');
    }

    storeUserData(formData, result) {
        this.userData = {
            formData: formData,
            result: result,
            timestamp: new Date().toISOString()
        };
        
        console.log('Storing user data:', this.userData);
        console.log('Result structure:', result);
        console.log('Has nutritional_targets:', !!(result && result.nutritional_targets));
        console.log('Has user_profile:', !!(result && result.user_profile));
        
        if (chrome.storage && chrome.storage.local) {
            chrome.storage.local.set({ 'fitnessAssistantData': this.userData }, () => {
                console.log('Data stored successfully in Chrome storage');
            });
        } else {
            console.error('Chrome storage not available');
        }
    }

    loadStoredData() {
        if (!chrome.storage || !chrome.storage.local) {
            console.error('Chrome storage not available');
            return;
        }
        
        chrome.storage.local.get(['fitnessAssistantData', 'fitnessAssistantSettings'], (result) => {
            if (result.fitnessAssistantData) {
                this.userData = result.fitnessAssistantData;
                this.populateForm();
            }
            if (result.fitnessAssistantSettings) {
                this.settings = result.fitnessAssistantSettings;
            }
        });
    }

    populateForm() {
        if (this.userData && this.userData.formData) {
            const data = this.userData.formData;
            document.getElementById('age').value = data.age || '';
            document.getElementById('gender').value = data.gender || '';
            document.getElementById('height').value = data.height || '';
            document.getElementById('weight').value = data.weight || '';
            document.getElementById('fitness-goal').value = data.fitness_goal || '';
            document.getElementById('timeline').value = data.timeline || '';
            document.getElementById('recent-meals').value = data.recent_meals || '';
            document.getElementById('daily-budget').value = data.daily_budget || '';
            document.getElementById('next-meal-budget').value = data.next_meal_budget || '';
        }
    }

    showLoading(show) {
        const loadingDiv = document.getElementById('loading');
        if (show) {
            loadingDiv.classList.remove('hidden');
        } else {
            loadingDiv.classList.add('hidden');
        }
    }

    showError(message) {
        const errorDiv = document.getElementById('error');
        errorDiv.textContent = message;
        errorDiv.classList.remove('hidden');
    }

    hideError() {
        const errorDiv = document.getElementById('error');
        errorDiv.classList.add('hidden');
    }

    updateUI() {
        // Any UI updates that need to happen on load
    }

    async handleSettingsSubmission() {
        try {
            const formData = new FormData(document.getElementById('settings-form'));
            const settings = {
                gemini_api_key: formData.get('gemini_api_key'),
                ai_mode: formData.get('ai_mode'),
                timestamp: new Date().toISOString()
            };

            // Save settings
            await this.saveSettings(settings);
            
            // Update API status
            await this.updateApiStatus();
            
            this.showSuccessMessage('Settings saved successfully!');
            
        } catch (error) {
            this.showError('Failed to save settings: ' + error.message);
        }
    }

    async saveSettings(settings) {
        return new Promise((resolve) => {
            if (!chrome.storage || !chrome.storage.local) {
                console.error('Chrome storage not available');
                resolve();
                return;
            }
            
            chrome.storage.local.set({ 'fitnessAssistantSettings': settings }, () => {
                this.settings = settings;
                resolve();
            });
        });
    }

    loadSettingsData() {
        if (this.settings) {
            document.getElementById('settings-gemini-api-key').value = this.settings.gemini_api_key || '';
            document.getElementById('ai-mode').value = this.settings.ai_mode || 'basic';
        }
        this.updateApiStatus();
        this.checkEnvironmentConfig();
    }
    
    checkEnvironmentConfig() {
        // Check if there's a .env file configuration
        try {
            // This would typically be done by the backend, but we can show a note
            const envNote = document.getElementById('env-note');
            if (envNote) {
                envNote.innerHTML = `
                    <div class="info-box">
                        <h4>🔧 Environment Configuration</h4>
                        <p>You can also configure your API key by creating a <code>.env</code> file in the extension directory:</p>
                        <pre>GEMINI_API_KEY=your_api_key_here
AI_MODE=enhanced</pre>
                        <p><em>This will automatically load when the backend processes your requests.</em></p>
                    </div>
                `;
            }
        } catch (error) {
            console.log('Environment config check not available:', error);
        }
    }
    
    isIndianDish(dishName) {
        // Validate that the dish is an authentic Indian dish
        const indianKeywords = [
            'dal', 'curry', 'roti', 'rice', 'sabzi', 'paratha', 'naan', 'puri',
            'biryani', 'pulao', 'khichdi', 'upma', 'dosa', 'idli', 'sambar',
            'raita', 'pickle', 'papad', 'lassi', 'chaas', 'chai', 'paneer',
            'rajma', 'chana', 'moong', 'masala', 'tadka', 'bhurji', 'bhuna',
            'jeera', 'ghee', 'coconut', 'turmeric', 'cumin', 'coriander',
            'garam masala', 'thali', 'tiffin', 'prasad', 'halwa', 'kheer',
            'chicken', 'fish', 'egg', 'aloo', 'palak', 'butter', 'grilled',
            'steamed', 'cucumber', 'chawal', 'khichdi', 'poha', 'vada'
        ];
        
        const dishLower = dishName.toLowerCase();
        return indianKeywords.some(keyword => dishLower.includes(keyword));
    }

    async updateApiStatus() {
        const apiKey = document.getElementById('settings-gemini-api-key').value;
        const statusDiv = document.getElementById('api-status');
        const statusText = document.getElementById('api-status-text');
        
        if (!apiKey || apiKey.trim() === '') {
            statusDiv.className = 'api-status not-configured';
            statusText.textContent = 'Not configured';
        } else {
            statusDiv.className = 'api-status configured';
            statusText.textContent = 'Configured';
        }
    }

    async testApiKey() {
        const apiKey = document.getElementById('settings-gemini-api-key').value;
        
        if (!apiKey || apiKey.trim() === '') {
            this.showError('Please enter an API key first');
            return;
        }

        try {
            this.showLoading(true);
            
            // Check if chrome.runtime is available
            if (!chrome.runtime || !chrome.runtime.sendMessage) {
                throw new Error('Chrome runtime not available');
            }
            
            // Send test request to background script
            const response = await chrome.runtime.sendMessage({
                action: 'testGeminiAPI',
                data: { apiKey: apiKey }
            });

            if (response && response.success) {
                this.showSuccessMessage('✅ API key is working correctly!');
                await this.updateApiStatus();
            } else {
                throw new Error(response?.error || 'API key test failed');
            }
            
        } catch (error) {
            this.showError('❌ API key test failed. Please check your key and try again.');
        } finally {
            this.showLoading(false);
        }
    }

    showSuccessMessage(message) {
        // Create a temporary success message
        const successDiv = document.createElement('div');
        successDiv.className = 'success-message';
        successDiv.textContent = message;
        
        const tabContent = document.querySelector('.tab-content.active');
        tabContent.appendChild(successDiv);
        
        // Remove after 3 seconds
        setTimeout(() => {
            if (successDiv.parentNode) {
                successDiv.parentNode.removeChild(successDiv);
            }
        }, 3000);
    }

    // Profile Management Methods
    loadSavedProfiles() {
        if (chrome.storage) {
            chrome.storage.local.get(['savedProfiles'], (result) => {
                this.savedProfiles = result.savedProfiles || {};
                this.updateProfileDropdown();
            });
        }
    }

    updateProfileDropdown() {
        const profileSelect = document.getElementById('profile-select');
        if (profileSelect) {
            // Clear existing options except the first one
            profileSelect.innerHTML = '<option value="">Select a saved profile...</option>';
            
            // Add saved profiles
            Object.keys(this.savedProfiles).forEach(userName => {
                const option = document.createElement('option');
                option.value = userName;
                option.textContent = `${userName} (${this.savedProfiles[userName].fitness_goal})`;
                profileSelect.appendChild(option);
            });
        }
    }

    loadProfile() {
        console.log('Load profile clicked');
        const profileSelect = document.getElementById('profile-select');
        const userName = profileSelect.value;
        console.log('Selected user name:', userName);
        console.log('Available profiles:', this.savedProfiles);
        
        if (!userName || !this.savedProfiles[userName]) {
            alert('Please select a valid profile to load.');
            return;
        }

        const profile = this.savedProfiles[userName];
        console.log('Loading profile:', profile);
        
        // Fill form with profile data
        document.getElementById('user-name').value = userName;
        document.getElementById('age').value = profile.age;
        document.getElementById('gender').value = profile.gender;
        document.getElementById('height').value = profile.height;
        document.getElementById('weight').value = profile.weight;
        document.getElementById('fitness-goal').value = profile.fitness_goal;
        document.getElementById('timeline').value = profile.timeline;
        document.getElementById('daily-budget').value = profile.daily_budget;
        document.getElementById('next-meal-budget').value = profile.next_meal_budget;
        document.getElementById('recent-meals').value = profile.recent_meals || '';

        this.currentUser = userName;
        alert(`Profile loaded for ${userName}!`);
    }

    saveProfile() {
        console.log('Save profile clicked');
        const userName = document.getElementById('user-name').value.trim();
        console.log('User name:', userName);
        
        if (!userName) {
            alert('Please enter your name to save the profile.');
            return;
        }

        // Get form data
        const formData = this.collectFormData();
        console.log('Form data collected:', formData);
        
        if (!formData) {
            alert('Please fill in all required fields before saving the profile.');
            return;
        }

        // Save to storage
        this.savedProfiles[userName] = formData;
        console.log('Saved profiles:', this.savedProfiles);
        
        if (chrome.storage) {
            chrome.storage.local.set({ savedProfiles: this.savedProfiles }, () => {
                if (chrome.runtime.lastError) {
                    console.error('Storage error:', chrome.runtime.lastError);
                    alert('Error saving profile: ' + chrome.runtime.lastError.message);
                } else {
                    console.log('Profile saved successfully');
                    this.updateProfileDropdown();
                    this.currentUser = userName;
                    alert(`Profile saved for ${userName}!`);
                }
            });
        } else {
            alert('Chrome storage not available');
        }
    }

    deleteProfile() {
        const profileSelect = document.getElementById('profile-select');
        const userName = profileSelect.value;
        
        if (!userName || !this.savedProfiles[userName]) {
            alert('Please select a profile to delete.');
            return;
        }

        if (confirm(`Are you sure you want to delete the profile for ${userName}?`)) {
            delete this.savedProfiles[userName];
            
            if (chrome.storage) {
                chrome.storage.local.set({ savedProfiles: this.savedProfiles }, () => {
                    this.updateProfileDropdown();
                    profileSelect.value = '';
                    alert(`Profile deleted for ${userName}!`);
                });
            }
        }
    }

    clearRecommendations() {
        // Clear previous recommendations when opening the plugin
        const resultsDiv = document.getElementById('results');
        if (resultsDiv) {
            resultsDiv.innerHTML = '';
        }
        
        const trackerDiv = document.getElementById('tracker-tab');
        if (trackerDiv) {
            trackerDiv.innerHTML = '<p>No data available. Please generate recommendations first.</p>';
        }
    }

    addRecommendationMessage(meal, recommendation) {
        // Add recommendation message to meal display
        const messageDiv = document.createElement('div');
        messageDiv.className = 'recommendation-message';
        
        // Determine message type based on recommendation
        if (recommendation.includes('protein')) {
            messageDiv.classList.add('high-protein');
        } else if (recommendation.includes('calorie')) {
            messageDiv.classList.add('high-calorie');
        } else if (recommendation.includes('carb')) {
            messageDiv.classList.add('high-carb');
        } else if (recommendation.includes('fat')) {
            messageDiv.classList.add('high-fat');
        }
        
        messageDiv.textContent = `💡 ${recommendation}`;
        return messageDiv;
    }

    addMacroNutrientSummary(container, result) {
        // Create macro nutrient summary section
        const summaryDiv = document.createElement('div');
        summaryDiv.className = 'macro-nutrient-summary';
        summaryDiv.style.cssText = `
            background: #f8f9fa;
            border: 2px solid #e9ecef;
            border-radius: 12px;
            padding: 20px;
            margin-bottom: 20px;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        `;

        // Get nutritional data
        const targets = result.nutritional_targets || {};
        const consumed = this.calculateConsumedNutrition(result);
        const remaining = this.calculateRemainingNutrition(targets, consumed);

        // Create summary content
        const summaryContent = document.createElement('div');
        summaryContent.innerHTML = `
            <h3 style="color: #2d3748; margin-bottom: 15px; font-size: 1.3rem;">
                📊 Daily Macro Nutrient Status
            </h3>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px;">
                ${this.createNutrientCard('🔥 Calories', targets.daily_calories, consumed.calories, remaining.calories, 'kcal')}
                ${this.createNutrientCard('💪 Protein', targets.daily_protein, consumed.protein, remaining.protein, 'g')}
                ${this.createNutrientCard('🍞 Carbs', targets.daily_carbs, consumed.carbs, remaining.carbs, 'g')}
                ${this.createNutrientCard('🥑 Fats', targets.daily_fats, consumed.fats, remaining.fats, 'g')}
            </div>
            <div style="margin-top: 15px; padding: 12px; background: #e6fffa; border-left: 4px solid #38b2ac; border-radius: 0 8px 8px 0;">
                <strong>💡 Recommendation:</strong> ${this.generateMacroRecommendation(remaining, targets)}
            </div>
        `;

        summaryDiv.appendChild(summaryContent);
        container.appendChild(summaryDiv);
    }

    calculateConsumedNutrition(result) {
        // Calculate consumed nutrition from previous meals
        const recentMeals = result.user_profile?.recent_meals || '';
        if (!recentMeals.trim()) {
            return { calories: 0, protein: 0, carbs: 0, fats: 0 };
        }

        // Simple estimation based on common Indian meals
        const meals = recentMeals.split(',').map(meal => meal.trim().toLowerCase());
        let totalCalories = 0, totalProtein = 0, totalCarbs = 0, totalFats = 0;

        meals.forEach(meal => {
            if (meal.includes('dal')) {
                totalCalories += 200; totalProtein += 12; totalCarbs += 30; totalFats += 4;
            }
            if (meal.includes('roti') || meal.includes('chapati')) {
                totalCalories += 100; totalProtein += 3; totalCarbs += 20; totalFats += 1;
            }
            if (meal.includes('rice')) {
                totalCalories += 150; totalProtein += 3; totalCarbs += 32; totalFats += 0;
            }
            if (meal.includes('chicken') || meal.includes('paneer')) {
                totalCalories += 180; totalProtein += 20; totalCarbs += 5; totalFats += 8;
            }
            if (meal.includes('egg') || meal.includes('omlete')) {
                totalCalories += 150; totalProtein += 12; totalCarbs += 2; totalFats += 10;
            }
            if (meal.includes('curry')) {
                totalCalories += 120; totalProtein += 8; totalCarbs += 15; totalFats += 6;
            }
        });

        return {
            calories: Math.round(totalCalories),
            protein: Math.round(totalProtein),
            carbs: Math.round(totalCarbs),
            fats: Math.round(totalFats)
        };
    }

    calculateRemainingNutrition(targets, consumed) {
        return {
            calories: Math.max(0, Math.round((targets.daily_calories || 0) - consumed.calories)),
            protein: Math.max(0, Math.round((targets.daily_protein || 0) - consumed.protein)),
            carbs: Math.max(0, Math.round((targets.daily_carbs || 0) - consumed.carbs)),
            fats: Math.max(0, Math.round((targets.daily_fats || 0) - consumed.fats))
        };
    }

    createNutrientCard(nutrientName, target, consumed, remaining, unit) {
        const percentage = target > 0 ? Math.round((consumed / target) * 100) : 0;
        const statusColor = percentage >= 100 ? '#48bb78' : percentage >= 75 ? '#ed8936' : '#f56565';
        const statusText = percentage >= 100 ? '✅ Complete' : percentage >= 75 ? '🟡 Almost there' : '🔴 Need more';

        return `
            <div style="background: white; border-radius: 8px; padding: 15px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                    <span style="font-weight: 600; color: #2d3748;">${nutrientName}</span>
                    <span style="color: ${statusColor}; font-weight: 600;">${statusText}</span>
                </div>
                <div style="background: #e2e8f0; height: 8px; border-radius: 4px; margin-bottom: 8px;">
                    <div style="background: ${statusColor}; height: 100%; width: ${Math.min(100, percentage)}%; border-radius: 4px; transition: width 0.3s;"></div>
                </div>
                <div style="font-size: 0.9rem; color: #4a5568;">
                    <div><strong>Target:</strong> ${target || 0}${unit}</div>
                    <div><strong>Consumed:</strong> ${consumed}${unit} (${percentage}%)</div>
                    <div><strong>Remaining:</strong> ${remaining}${unit}</div>
                </div>
            </div>
        `;
    }

    generateMacroRecommendation(remaining, targets) {
        const recommendations = [];
        
        if (remaining.calories > targets.daily_calories * 0.3) {
            recommendations.push('Focus on calorie-dense Indian meals like biryani or paratha');
        }
        if (remaining.protein > targets.daily_protein * 0.3) {
            recommendations.push('Add protein-rich foods like dal, paneer, or chicken curry');
        }
        if (remaining.carbs > targets.daily_carbs * 0.3) {
            recommendations.push('Include carbohydrate sources like rice, roti, or potatoes');
        }
        if (remaining.fats > targets.daily_fats * 0.3) {
            recommendations.push('Add healthy fats like ghee, nuts, or coconut');
        }

        if (recommendations.length === 0) {
            return 'Your nutritional needs are well balanced! Maintain your current eating pattern.';
        }

        return recommendations.join('. ') + '.';
    }

    generateMealNameFromIngredients(ingredients) {
        if (!ingredients || ingredients.length === 0) {
            return "Meal";
        }

        // Convert ingredients to lowercase for processing
        const ingredientsLower = ingredients.map(ing => ing.toLowerCase());
        
        // Check if ingredients are Indian or Western
        const hasIndianIngredients = ingredientsLower.some(ing => 
            ing.includes('dal') || ing.includes('roti') || ing.includes('rice') || 
            ing.includes('paneer') || ing.includes('curry') || ing.includes('masala') ||
            ing.includes('tadka') || ing.includes('jeera') || ing.includes('turmeric') ||
            ing.includes('garam') || ing.includes('coriander') || ing.includes('cumin')
        );
        
        const hasWesternIngredients = ingredientsLower.some(ing => 
            ing.includes('salmon') || ing.includes('quinoa') || ing.includes('asparagus') ||
            ing.includes('olive oil') || ing.includes('lemon') || ing.includes('garlic')
        );
        
        // Main protein source
        let proteinSource = '';
        if (ingredientsLower.some(ing => ing.includes('salmon'))) {
            proteinSource = 'Salmon';
        } else if (ingredientsLower.some(ing => ing.includes('chicken'))) {
            proteinSource = 'Chicken';
        } else if (ingredientsLower.some(ing => ing.includes('paneer'))) {
            proteinSource = 'Paneer';
        } else if (ingredientsLower.some(ing => ing.includes('egg'))) {
            proteinSource = 'Egg';
        } else if (ingredientsLower.some(ing => ing.includes('fish'))) {
            proteinSource = 'Fish';
        } else if (ingredientsLower.some(ing => ing.includes('dal'))) {
            proteinSource = 'Dal';
        } else if (ingredientsLower.some(ing => ing.includes('rajma'))) {
            proteinSource = 'Rajma';
        } else if (ingredientsLower.some(ing => ing.includes('aloo') || ing.includes('potato'))) {
            proteinSource = 'Aloo';
        }

        // Cooking method/style
        let cookingMethod = '';
        if (ingredientsLower.some(ing => ing.includes('grilled'))) {
            cookingMethod = 'Grilled';
        } else if (ingredientsLower.some(ing => ing.includes('steamed'))) {
            cookingMethod = 'Steamed';
        } else if (ingredientsLower.some(ing => ing.includes('roasted'))) {
            cookingMethod = 'Roasted';
        } else if (ingredientsLower.some(ing => ing.includes('butter'))) {
            cookingMethod = 'Butter';
        } else if (ingredientsLower.some(ing => ing.includes('tadka'))) {
            cookingMethod = 'Tadka';
        } else if (ingredientsLower.some(ing => ing.includes('curry'))) {
            cookingMethod = 'Curry';
        } else if (ingredientsLower.some(ing => ing.includes('masala'))) {
            cookingMethod = 'Masala';
        } else if (ingredientsLower.some(ing => ing.includes('biryani'))) {
            cookingMethod = 'Biryani';
        } else if (ingredientsLower.some(ing => ing.includes('khichdi'))) {
            cookingMethod = 'Khichdi';
        } else if (ingredientsLower.some(ing => ing.includes('poha'))) {
            cookingMethod = 'Poha';
        } else if (ingredientsLower.some(ing => ing.includes('upma'))) {
            cookingMethod = 'Upma';
        } else if (ingredientsLower.some(ing => ing.includes('dosa'))) {
            cookingMethod = 'Dosa';
        }

        // Main grain/carb
        let grain = '';
        if (ingredientsLower.some(ing => ing.includes('quinoa'))) {
            grain = 'Quinoa';
        } else if (ingredientsLower.some(ing => ing.includes('rice'))) {
            grain = 'Rice';
        } else if (ingredientsLower.some(ing => ing.includes('roti'))) {
            grain = 'Roti';
        } else if (ingredientsLower.some(ing => ing.includes('paratha'))) {
            grain = 'Paratha';
        } else if (ingredientsLower.some(ing => ing.includes('naan'))) {
            grain = 'Naan';
        } else if (ingredientsLower.some(ing => ing.includes('chapati'))) {
            grain = 'Chapati';
        }

        // Side/accompaniment
        let accompaniment = '';
        if (ingredientsLower.some(ing => ing.includes('asparagus'))) {
            accompaniment = 'Asparagus';
        } else if (ingredientsLower.some(ing => ing.includes('lemon'))) {
            accompaniment = 'Lemon';
        } else if (ingredientsLower.some(ing => ing.includes('raita'))) {
            accompaniment = 'Raita';
        } else if (ingredientsLower.some(ing => ing.includes('curd'))) {
            accompaniment = 'Curd';
        } else if (ingredientsLower.some(ing => ing.includes('lassi'))) {
            accompaniment = 'Lassi';
        } else if (ingredientsLower.some(ing => ing.includes('pickle'))) {
            accompaniment = 'Pickle';
        } else if (ingredientsLower.some(ing => ing.includes('salad'))) {
            accompaniment = 'Salad';
        } else if (ingredientsLower.some(ing => ing.includes('papad'))) {
            accompaniment = 'Papad';
        }

        // Build the meal name based on cuisine type
        let mealName = '';
        
        if (hasWesternIngredients) {
            // Western-style naming
            if (cookingMethod && proteinSource) {
                mealName = `${cookingMethod} ${proteinSource}`;
            } else if (proteinSource) {
                mealName = proteinSource;
            } else if (cookingMethod) {
                mealName = cookingMethod;
            } else {
                mealName = 'Healthy';
            }
        } else {
            // Indian-style naming
            if (cookingMethod && proteinSource) {
                mealName = `${proteinSource} ${cookingMethod}`;
            } else if (proteinSource) {
                mealName = proteinSource;
            } else if (cookingMethod) {
                mealName = cookingMethod;
            } else {
                mealName = 'Indian';
            }
        }

        // Add grain
        if (grain) {
            mealName += ` with ${grain}`;
        }

        // Add accompaniment
        if (accompaniment) {
            mealName += ` and ${accompaniment}`;
        }

        // Special cases for complete dishes
        if (hasWesternIngredients) {
            // Western special cases
            if (ingredientsLower.some(ing => ing.includes('salmon')) && ingredientsLower.some(ing => ing.includes('quinoa'))) {
                mealName = 'Salmon with Quinoa';
            } else if (ingredientsLower.some(ing => ing.includes('salmon')) && ingredientsLower.some(ing => ing.includes('asparagus'))) {
                mealName = 'Salmon with Asparagus';
            }
        } else {
            // Indian special cases
            if (ingredientsLower.some(ing => ing.includes('dal')) && ingredientsLower.some(ing => ing.includes('rice'))) {
                mealName = 'Dal Chawal';
            } else if (ingredientsLower.some(ing => ing.includes('rajma')) && ingredientsLower.some(ing => ing.includes('rice'))) {
                mealName = 'Rajma Chawal';
            } else if (ingredientsLower.some(ing => ing.includes('chicken')) && ingredientsLower.some(ing => ing.includes('rice')) && ingredientsLower.some(ing => ing.includes('biryani'))) {
                mealName = 'Chicken Biryani';
            } else if (ingredientsLower.some(ing => ing.includes('paneer')) && ingredientsLower.some(ing => ing.includes('butter'))) {
                mealName = 'Paneer Butter Masala';
            } else if (ingredientsLower.some(ing => ing.includes('aloo')) && ingredientsLower.some(ing => ing.includes('paratha'))) {
                mealName = 'Aloo Paratha';
            } else if (ingredientsLower.some(ing => ing.includes('egg')) && ingredientsLower.some(ing => ing.includes('curry'))) {
                mealName = 'Egg Curry';
            } else if (ingredientsLower.some(ing => ing.includes('fish')) && ingredientsLower.some(ing => ing.includes('curry'))) {
                mealName = 'Fish Curry';
            }
        }

        return mealName;
    }
    
    testDataStorage() {
        console.log('=== TESTING DATA STORAGE ===');
        console.log('Current userData:', this.userData);
        
        if (chrome.storage && chrome.storage.local) {
            chrome.storage.local.get(['fitnessAssistantData'], (result) => {
                console.log('Storage result:', result);
                if (result.fitnessAssistantData) {
                    console.log('Stored data:', JSON.stringify(result.fitnessAssistantData, null, 2));
                    alert('Data found in storage! Check console for details.');
                } else {
                    console.log('No data in storage');
                    alert('No data found in storage. Creating test data...');
                    this.createTestData();
                }
            });
        } else {
            console.log('Chrome storage not available');
            alert('Chrome storage not available.');
        }
    }
    
    createTestData() {
        console.log('Creating test data...');
        const testData = {
            formData: {
                name: 'Test User',
                age: 30,
                gender: 'male',
                height: 175,
                weight: 70,
                fitness_goal: 'muscle_gain',
                timeline: '6 months',
                daily_budget: 300,
                next_meal_budget: 80
            },
            result: {
                user_profile: {
                    name: 'Test User',
                    age: 30,
                    gender: 'male',
                    height: 175,
                    weight: 70,
                    fitness_goal: 'muscle_gain',
                    timeline: '6 months',
                    daily_budget: 300,
                    next_meal_budget: 80,
                    bmi: 22.9
                },
                nutritional_targets: {
                    daily_calories: 2500,
                    daily_protein: 168,
                    daily_carbs: 250,
                    daily_fats: 83,
                    per_meal_calories: 625,
                    per_meal_protein: 42,
                    per_meal_carbs: 62,
                    per_meal_fats: 21
                },
                recommendations: ['Test meal 1', 'Test meal 2', 'Test meal 3'],
                reasoning: 'Test data for debugging',
                confidence_score: 0.9
            },
            timestamp: new Date().toISOString()
        };
        
        this.userData = testData;
        
        if (chrome.storage && chrome.storage.local) {
            chrome.storage.local.set({ 'fitnessAssistantData': testData }, () => {
                console.log('Test data stored successfully');
                alert('Test data created and stored! Reload the tracker tab.');
                this.loadTrackerData();
            });
        }
    }
}

// Global functions removed - using event listeners instead

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Only initialize if we're in a Chrome extension context
    if (typeof chrome !== 'undefined' && chrome.runtime) {
        try {
            window.fitnessAssistant = new FitnessAssistant();
        } catch (error) {
            console.error('Failed to initialize Fitness Assistant:', error);
            // Show error message to user
            const container = document.querySelector('.container');
            if (container) {
                container.innerHTML = `
                    <div style="text-align: center; padding: 40px; color: #e53e3e;">
                        <h2>❌ Initialization Error</h2>
                        <p>Failed to initialize the Fitness Assistant.</p>
                        <p>Please reload the extension and try again.</p>
                    </div>
                `;
            }
        }
    }
});
