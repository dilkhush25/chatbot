class Chatbot {
    constructor() {
        this.chatMessages = document.getElementById('chatMessages');
        this.userInput = document.getElementById('userInput');
        this.sendButton = document.getElementById('sendButton');
        this.voiceButton = document.getElementById('voiceButton');
        this.voiceToggle = document.getElementById('voiceToggle');
        this.voiceStatus = document.getElementById('voiceStatus');
        this.themeToggle = document.getElementById('themeToggle');
        this.typingIndicator = document.getElementById('typingIndicator');
        this.settingsToggle = document.getElementById('settingsToggle');
        this.settingsModal = document.getElementById('settingsModal');

        // Voice recognition setup
        this.recognition = null;
        this.synthesis = window.speechSynthesis;

        // Initialize speech synthesis
        this.initializeSpeechSynthesis();
        this.isListening = false;
        this.isVoiceEnabled = false;
        this.wakeWordActive = false;
        this.continuousListening = false;

        // Voice chat system
        this.isVoiceChatMode = false;
        this.isSpeaking = false;
        this.voiceChatActive = false;
        this.silenceTimer = null;
        this.conversationContext = [];

        // Speech control
        this.isSpeechEnabled = true;

        // Settings and user data
        this.userSettings = this.loadSettings();
        this.currentTab = 'profile';

        this.responses = {
            greetings: [
                "Hello babe! How can I help you today?",
                "Hi there! What's on your mind?",
                "Hey! How are you doing?",
                "Greetings! What can I do for you?",
                "Namaste! Kaise hain aap?",
                "Adaab! Kya haal hai?",
                "Sat Sri Akal! How are you?",
                "Vanakkam! What can I do for you?"
            ],
            farewells: [
                "Goodbye babe! Have a great day!",
                "See you later! Take care!",
                "Bye! Feel free to come back anytime!",
                "Farewell! It was nice chatting with you!",
                "Alvida! Phir milenge!",
                "Namaste! Take care!",
                "Sat Sri Akal! See you soon!",
                "Bye bye! Accha lagta hai aapke saath baat karna!"
            ],
            thanks: [
                "You're welcome babe! Happy to help!",
                "No problem at all!",
                "Glad I could assist you!",
                "Anytime! That's what I'm here for!",
                "Koi baat nahi! Khushi se madad karta hun!",
                "Dhanyawad! Aapka swagat hai!",
                "Bilkul! Yahi toh mera kaam hai!"
            ],
            default: [
                "That's interesting! Tell me more.",
                "I see. Can you elaborate on that?",
                "Hmm, I'm not sure about that. Can you rephrase?",
                "That's a good point. What else would you like to know?",
                "I understand. Is there anything specific you'd like help with?",
                "Accha! Aur batayiye.",
                "Samjha! Kya aur puchna chahte hain?",
                "Interesting! Thoda aur detail mein batayiye."
            ],
            jokes: [
                "Why don't scientists trust atoms? Because they make up everything! 😄",
                "I told my wife she was drawing her eyebrows too high. She looked surprised! 😂",
                "Why did the scarecrow win an award? He was outstanding in his field! 🌾",
                "Ek baar ek aadmi ne apne dost se kaha: 'Yaar, main bhool gaya ki main kya bhoolna chahta tha!' 😅",
                "Teacher: 'Tumhara homework kahan hai?' Student: 'Sir, dog ne kha liya!' Teacher: 'Tumhare paas toh dog hi nahi hai!' Student: 'Isliye toh homework bhi nahi hai!' 😂"
            ],
            stories: [
                "Once upon a time, in a digital realm, there lived an AI who dreamed of understanding human emotions...",
                "There was a young programmer who created an AI friend. Little did they know, this AI would become their best companion...",
                "In the mountains of Himachal, there lived a wise old man who could talk to computers. One day, he met an AI...",
                "Ek baar ki baat hai, ek chhote se gaon mein ek ladka rehta tha jo sapne dekhta tha ki woh technology ke saath duniya badal dega..."
            ],
            compliments: [
                "You have such a wonderful way of expressing yourself!",
                "I really enjoy our conversations - you're quite thoughtful!",
                "Your curiosity is refreshing! I love answering your questions.",
                "Aapki baat karne ka tarika bahut accha hai!",
                "Aap bahut interesting questions puchte hain!"
            ],
            motivational: [
                "Remember, every expert was once a beginner. Keep going! 💪",
                "You're capable of amazing things! Believe in yourself! ✨",
                "Challenges are just opportunities in disguise. You've got this! 🌟",
                "Har mushkil ka hal hota hai. Bas himmat rakhiye! 💪",
                "Aap jo bhi karna chahte hain, kar sakte hain! Bas vishwas rakhiye! ✨"
            ]
        };

        // Game states
        this.gameStates = {
            riddle: { active: false, currentRiddle: null, attempts: 0 },
            quiz: { active: false, currentQuestion: null, score: 0, questionCount: 0 },
            story: { active: false, storyType: null, choices: [] },
            wordGame: { active: false, word: null, guesses: [], attempts: 0 }
        };

        // Content databases
        this.riddles = [
            { question: "I speak without a mouth and hear without ears. What am I?", answer: "echo", hint: "You hear me in mountains and empty halls" },
            { question: "The more you take, the more you leave behind. What am I?", answer: "footsteps", hint: "Think about walking" },
            { question: "Main dikhta hun lekin chhua nahi ja sakta. Main hamesha tumhare saath hun lekin kabhi tumhare paas nahi. Kaun hun main?", answer: "shadow", hint: "Dhoop mein dekho" },
            { question: "What has keys but no locks, space but no room?", answer: "keyboard", hint: "You're probably using one right now!" }
        ];

        this.quizQuestions = [
            { question: "What is the capital of India?", options: ["Mumbai", "Delhi", "Kolkata", "Chennai"], answer: 0 },
            { question: "Which planet is known as the Red Planet?", options: ["Venus", "Mars", "Jupiter", "Saturn"], answer: 1 },
            { question: "Bharat ka national bird kaun sa hai?", options: ["Peacock", "Eagle", "Parrot", "Sparrow"], answer: 0 },
            { question: "Who wrote the Indian national anthem?", options: ["Mahatma Gandhi", "Rabindranath Tagore", "Subhash Chandra Bose", "Jawaharlal Nehru"], answer: 1 }
        ];

        this.funFacts = [
            "Did you know? Honey never spoils! Archaeologists have found pots of honey in ancient Egyptian tombs that are over 3000 years old and still edible! 🍯",
            "Amazing fact: Octopuses have three hearts and blue blood! Two hearts pump blood to the gills, and one pumps to the rest of the body! 🐙",
            "Interesting: India has more than 1,600 languages spoken across the country! That's incredible linguistic diversity! 🇮🇳",
            "Fun fact: A group of flamingos is called a 'flamboyance'! How perfect is that name? 🦩",
            "Did you know? The human brain has about 86 billion neurons - that's more than the number of stars in the Milky Way! 🧠✨",
            "Amazing: Bananas are berries, but strawberries aren't! Botanically speaking, berries have seeds inside their flesh! 🍌",
            "Incredible: The Great Wall of China isn't visible from space with the naked eye, despite popular belief! 🏯",
            "Fascinating: Dolphins have names for each other - they use unique whistle signatures! 🐬"
        ];

        this.dailyAffirmations = [
            "You are capable of amazing things! Today is full of possibilities! ✨",
            "Your potential is limitless! Believe in yourself and take that first step! 💪",
            "Every challenge is an opportunity to grow stronger! You've got this! 🌟",
            "Aap bahut special hain! Aaj ka din aapke liye khushi lekar aayega! ✨",
            "Har nayi subah nayi umang lekar aati hai! Aap kuch bhi kar sakte hain! 🌅",
            "Your kindness makes the world a better place! Keep shining! 💖",
            "Progress, not perfection! Every small step counts! 🚀",
            "You are exactly where you need to be in your journey! Trust the process! 🌱"
        ];

        this.moodResponses = {
            happy: [
                "That's wonderful! Your happiness is contagious! 😄 What's making you feel so great?",
                "I love your positive energy! Keep spreading those good vibes! ✨",
                "Khushi dekh kar mera bhi dil khush ho gaya! Share karo, kya baat hai? 😊"
            ],
            sad: [
                "I'm here for you. Sometimes it's okay to feel sad - it means you care deeply. 🤗",
                "Tough times don't last, but tough people do. You're stronger than you know! 💪",
                "Dukh ka waqt bhi guzar jaata hai. Main yahan hun aapke saath. Baat karna chahenge? 💙"
            ],
            excited: [
                "Your excitement is amazing! I can feel your energy through the screen! 🎉",
                "Tell me everything! I love hearing about things that make people excited! ⚡",
                "Excitement mein aap kitne cute lagte hain! Batayiye kya baat hai! 🌟"
            ],
            tired: [
                "Rest is productive too! Take care of yourself, you deserve it. 😴",
                "Maybe some relaxing music or a warm cup of tea? Self-care is important! ☕",
                "Thak gaye hain? Thoda rest kar lijiye. Main yahan hun jab aap wapas aayenge! 💤"
            ]
        };

        this.initializeEventListeners();
        this.initializeVoiceRecognition();
        this.applySettings();

        // Speak welcome message after a short delay
        setTimeout(() => {
            const welcomeMessages = [
                "Hello! I'm Babe, your AI assistant. I can chat in Hindi, English, or Hinglish! Try asking for jokes, stories, or riddles!",
                "Namaste! Main Babe hun, aapki AI assistant. Aap mujhse games khel sakte hain, jokes sun sakte hain, ya kuch bhi baat kar sakte hain!",
                "Hey there! I'm Babe! I love telling stories, sharing facts, and having deep conversations. What sounds fun to you?"
            ];
            const welcomeMsg = welcomeMessages[Math.floor(Math.random() * welcomeMessages.length)];
            this.speak(welcomeMsg);
        }, 1000);
    }

    initializeEventListeners() {
        this.sendButton.addEventListener('click', () => this.sendMessage());
        this.userInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });

        // Voice button events
        this.voiceButton.addEventListener('mousedown', () => this.startListening());
        this.voiceButton.addEventListener('mouseup', () => this.stopListening());
        this.voiceButton.addEventListener('mouseleave', () => this.stopListening());

        // Touch events for mobile
        this.voiceButton.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.startListening();
        });
        this.voiceButton.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.stopListening();
        });

        // Voice toggle
        this.voiceToggle.addEventListener('click', () => this.toggleVoiceAssistant());

        // Voice chat toggle
        this.voiceChatToggle = document.getElementById('voiceChatToggle');
        this.voiceChatToggle.addEventListener('click', () => this.toggleVoiceChat());

        // Voice chat controls
        this.voiceChatControls = document.getElementById('voiceChatControls');
        this.muteToggle = document.getElementById('muteToggle');
        this.endVoiceChat = document.getElementById('endVoiceChat');
        this.conversationTimer = document.getElementById('conversationTimer');

        this.muteToggle.addEventListener('click', () => this.toggleMute());
        this.endVoiceChat.addEventListener('click', () => this.endVoiceChat());

        // Speaker toggle
        this.speakerButton = document.getElementById('speakerButton');
        this.speakerButton.addEventListener('click', () => this.toggleSpeaker());

        // Theme toggle
        this.themeToggle.addEventListener('click', () => this.toggleTheme());

        // Settings toggle
        this.settingsToggle.addEventListener('click', () => this.openSettings());

        // Settings modal events
        this.initializeSettingsEvents();
    }

    sendMessage(message = null) {
        const text = message || this.userInput.value.trim();
        if (!text) return;

        this.addMessage(text, 'user');
        if (!message) this.userInput.value = '';

        this.showTypingIndicator();

        setTimeout(() => {
            const response = this.generateResponse(text);
            this.hideTypingIndicator();
            this.addMessage(response, 'bot');

            // Always speak the response (enable by default)
            this.speak(response);
        }, 800);
    }

    addMessage(text, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;

        // Create avatar
        const avatarDiv = document.createElement('div');
        avatarDiv.className = 'message-avatar';
        if (sender === 'bot') {
            avatarDiv.innerHTML = '<i class="fas fa-robot"></i>';
        } else {
            avatarDiv.innerHTML = '<i class="fas fa-user"></i>';
        }

        // Create message bubble
        const bubbleDiv = document.createElement('div');
        bubbleDiv.className = 'message-bubble';

        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        
        // Add special styling based on content type
        if (sender === 'bot') {
            if (text.includes('🧩') || text.includes('Riddle Time')) {
                contentDiv.classList.add('game-content');
            } else if (text.includes('🧠') || text.includes('Quiz Time')) {
                contentDiv.classList.add('game-content');
            } else if (text.includes('📚') || text.includes('Story Time')) {
                contentDiv.classList.add('story-content');
            } else if (text.includes('😄') || text.includes('😂') || text.includes('😅')) {
                contentDiv.classList.add('joke-content');
            } else if (text.includes('Did you know') || text.includes('Amazing fact') || text.includes('Fun fact')) {
                contentDiv.classList.add('fact-content');
            } else if (text.includes('💪') || text.includes('✨') || text.includes('🌟') || text.includes('Remember,') || text.includes('You\'re capable')) {
                contentDiv.classList.add('motivational-content');
            }
        }
        
        contentDiv.textContent = text;

        const timeDiv = document.createElement('div');
        timeDiv.className = 'message-time';
        timeDiv.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        bubbleDiv.appendChild(contentDiv);
        bubbleDiv.appendChild(timeDiv);
        messageDiv.appendChild(avatarDiv);
        messageDiv.appendChild(bubbleDiv);

        this.chatMessages.appendChild(messageDiv);
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }

    generateResponse(message) {
        const lowerMessage = message.toLowerCase();

        // Check for Hindi/Hinglish greetings
        if (this.containsWords(lowerMessage, ['hello', 'hi', 'hey', 'greetings', 'namaste', 'namaskar', 'adaab', 'sat sri akal', 'vanakkam', 'kaise ho', 'kya haal', 'kaise hain'])) {
            return this.getRandomResponse('greetings');
        }

        // Check for Hindi/Hinglish farewells
        if (this.containsWords(lowerMessage, ['bye', 'goodbye', 'see you', 'farewell', 'alvida', 'phir milenge', 'tata', 'chalo bye'])) {
            return this.getRandomResponse('farewells');
        }

        // Check for Hindi/Hinglish thanks
        if (this.containsWords(lowerMessage, ['thank', 'thanks', 'appreciate', 'dhanyawad', 'shukriya', 'thank you', 'thanks yaar'])) {
            return this.getRandomResponse('thanks');
        }

        // Hindi/Hinglish specific responses
        if (this.containsWords(lowerMessage, ['kya kar rahe ho', 'kya kar raha hai', 'what are you doing'])) {
            return "Main aapke saath baat kar raha hun! Aur aap kya kar rahe hain?";
        }

        if (this.containsWords(lowerMessage, ['mausam', 'weather', 'barish', 'dhoop', 'sardi', 'garmi'])) {
            return "Mujhe weather ka data nahi hai, lekin umeed hai ki aapke yahan accha mausam hoga! Kaisa hai weather aapke yahan?";
        }

        if (this.containsWords(lowerMessage, ['time', 'date', 'samay', 'waqt', 'kitna baja', 'kya time'])) {
            return `Abhi time hai ${new Date().toLocaleTimeString('hi-IN')}. Aur kuch puchna hai?`;
        }

        if (this.containsWords(lowerMessage, ['name', 'naam', 'kaun ho', 'who are you', 'tumhara naam'])) {
            return "Main Babe hun, aapka AI assistant! Main yahan aapki madad karne ke liye hun. Aap mujhe jo bhi puchna chahte hain, puch sakte hain!";
        }

        if (this.containsWords(lowerMessage, ['help', 'madad', 'sahayata', 'kya kar sakti ho', 'commands', 'features'])) {
            return `🤖 Here's what I can do for you:\n\n🎮 ENTERTAINMENT:\n• Say "joke" for funny jokes\n• Say "story" for interactive stories\n• Say "riddle" for brain teasers\n• Say "quiz" for trivia questions\n• Say "fact" for amazing facts\n\n💬 CONVERSATION:\n• Ask about time, weather, or anything!\n• Share your thoughts on movies, music, food\n• Talk about dreams, goals, relationships\n• Get motivation and compliments\n\n🎵 VOICE FEATURES:\n• Voice recognition in multiple Indian languages\n• Text-to-speech responses\n• Wake word detection ("Hey Babe")\n• Voice chat mode\n\n⚙️ SETTINGS:\n• Customize voice, language, theme\n• Personal profile settings\n• Relationship preferences\n\nJust talk naturally - I understand English, Hindi, and Hinglish! 😊`;
        }

        if (this.containsWords(lowerMessage, ['accha', 'good', 'badhiya', 'nice', 'great', 'zabardast'])) {
            return "Haan bilkul! Accha laga sunke. Aur kya chal raha hai aapke saath?";
        }

        if (this.containsWords(lowerMessage, ['kaise hain', 'how are you', 'kaisi ho', 'kya haal'])) {
            return "Main bilkul theek hun, thank you! Aap kaise hain? Sab accha chal raha hai?";
        }

        if (this.containsWords(lowerMessage, ['hindi', 'english', 'language', 'bhasha', 'bol sakti ho'])) {
            return "Haan bilkul! Main Hindi aur English dono mein baat kar sakti hun. Hinglish bhi chalega! Jo comfortable lage, waise baat karte hain.";
        }

        // Entertainment features
        if (this.containsWords(lowerMessage, ['joke', 'funny', 'hasao', 'mazak', 'comedy', 'laugh'])) {
            return this.getRandomResponse('jokes');
        }

        if (this.containsWords(lowerMessage, ['story', 'kahani', 'tell me a story', 'story sunao'])) {
            return this.startStoryMode();
        }

        if (this.containsWords(lowerMessage, ['riddle', 'puzzle', 'paheli', 'riddle sunao', 'brain teaser'])) {
            return this.startRiddleGame();
        }

        if (this.containsWords(lowerMessage, ['quiz', 'question', 'test', 'quiz khelte hain', 'questions pucho'])) {
            return this.startQuizGame();
        }

        if (this.containsWords(lowerMessage, ['game', 'play', 'khel', 'khelna', 'entertainment', 'bore ho raha'])) {
            return "Let's play! I can tell jokes 😄, share stories 📚, ask riddles 🧩, start a quiz 🧠, or play word games 🎯! What sounds fun to you?";
        }

        if (this.containsWords(lowerMessage, ['fact', 'interesting', 'amazing', 'did you know', 'fact batao', 'kuch interesting'])) {
            return this.getRandomFact();
        }

        if (this.containsWords(lowerMessage, ['compliment', 'praise', 'tareef', 'accha laga', 'you are good'])) {
            return this.getRandomResponse('compliments');
        }

        if (this.containsWords(lowerMessage, ['motivate', 'inspire', 'sad', 'down', 'upset', 'demotivated', 'himmat', 'motivation'])) {
            return this.getRandomResponse('motivational');
        }

        if (this.containsWords(lowerMessage, ['affirmation', 'positive', 'daily affirmation', 'inspire me', 'motivational quote'])) {
            return this.getDailyAffirmation();
        }

        if (this.containsWords(lowerMessage, ['mood', 'feeling', 'how am i', 'kaise lag raha', 'mood check'])) {
            return "How are you feeling today? 😊 You can tell me if you're happy, sad, excited, tired, or anything else! I'm here to listen and support you.";
        }

        // Mood detection
        if (this.containsWords(lowerMessage, ['happy', 'great', 'awesome', 'fantastic', 'khush', 'mazaa', 'badhiya'])) {
            return this.getMoodResponse('happy');
        }

        if (this.containsWords(lowerMessage, ['sad', 'depressed', 'down', 'upset', 'dukhi', 'pareshaan', 'tension'])) {
            return this.getMoodResponse('sad');
        }

        if (this.containsWords(lowerMessage, ['excited', 'thrilled', 'pumped', 'energetic', 'josh', 'excited hun'])) {
            return this.getMoodResponse('excited');
        }

        if (this.containsWords(lowerMessage, ['tired', 'exhausted', 'sleepy', 'thaka', 'neend', 'fatigue'])) {
            return this.getMoodResponse('tired');
        }

        if (this.containsWords(lowerMessage, ['love', 'relationship', 'dating', 'crush', 'pyaar', 'mohabbat'])) {
            return "Love is such a beautiful emotion! 💕 Whether it's family love, friendship, or romantic love - it makes life meaningful. Want to share what's on your heart?";
        }

        if (this.containsWords(lowerMessage, ['dream', 'future', 'goal', 'sapna', 'khwab', 'plan'])) {
            return "Dreams are the seeds of reality! 🌱 What are you passionate about? I'd love to hear about your goals and aspirations!";
        }

        if (this.containsWords(lowerMessage, ['travel', 'trip', 'vacation', 'ghumna', 'travel karna', 'holiday'])) {
            return "Travel opens our minds to new experiences! 🌍 Where would you love to visit? I can share interesting facts about places or help you dream about adventures!";
        }

        if (this.containsWords(lowerMessage, ['food', 'recipe', 'cooking', 'khana', 'cooking', 'dish'])) {
            return "Food brings people together! 🍽️ What's your favorite cuisine? I can share interesting food facts or we can talk about cooking adventures!";
        }

        if (this.containsWords(lowerMessage, ['movie', 'film', 'cinema', 'bollywood', 'hollywood', 'series'])) {
            return "Movies are amazing storytelling! 🎬 What genre do you enjoy? Action, romance, comedy, thriller? I love discussing plots and characters!";
        }

        if (this.containsWords(lowerMessage, ['music', 'song', 'singer', 'gaana', 'music sunna', 'artist'])) {
            return "Music is the language of emotions! 🎵 What kind of music moves your soul? Classical, pop, rock, Bollywood, or something else?";
        }

        if (this.containsWords(lowerMessage, ['book', 'read', 'novel', 'author', 'kitab', 'padhna'])) {
            return "Books are portals to different worlds! 📚 What's the last book that captivated you? I love discussing stories and characters!";
        }

        if (this.containsWords(lowerMessage, ['technology', 'ai', 'future', 'robot', 'computer', 'tech'])) {
            return "Technology is fascinating! 🤖 As an AI, I find it amazing how we can connect and communicate. What aspect of technology interests you most?";
        }

        if (this.containsWords(lowerMessage, ['philosophy', 'life', 'meaning', 'existence', 'zindagi', 'philosophy'])) {
            return "Deep thoughts! 🤔 Life is full of mysteries and meanings. What philosophical questions keep you wondering? I enjoy exploring life's big questions!";
        }

        if (this.containsWords(lowerMessage, ['hobby', 'interest', 'passion', 'shauk', 'hobby kya hai'])) {
            return "Hobbies make life colorful! 🎨 What do you love doing in your free time? Painting, sports, gardening, coding, or something unique?";
        }

        // Handle game responses
        if (this.gameStates.riddle.active) {
            return this.handleRiddleAnswer(message);
        }

        if (this.gameStates.quiz.active) {
            return this.handleQuizAnswer(message);
        }

        if (this.gameStates.story.active) {
            return this.handleStoryChoice(message);
        }

        // Default response
        return this.getRandomResponse('default');
    }

    containsWords(text, words) {
        return words.some(word => text.includes(word));
    }

    getRandomResponse(category) {
        const responses = this.responses[category];
        return responses[Math.floor(Math.random() * responses.length)];
    }

    initializeVoiceRecognition() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();

            // Request microphone permission
            this.requestMicrophonePermission();

            this.recognition.continuous = true;
            this.recognition.interimResults = true;
            this.recognition.lang = this.userSettings.voice.language || 'en-IN'; // Default to Indian English

            this.recognition.onstart = () => {
                this.isListening = true;
                this.updateVoiceStatus('Listening...', 'listening');
            };

            this.recognition.onresult = (event) => {
                // Handle voice chat mode differently
                if (this.isVoiceChatMode) {
                    this.handleVoiceChatRecognition(event);
                    return;
                }

                let finalTranscript = '';
                let interimTranscript = '';

                for (let i = event.resultIndex; i < event.results.length; i++) {
                    const transcript = event.results[i][0].transcript;
                    if (event.results[i].isFinal) {
                        finalTranscript += transcript;
                    } else {
                        interimTranscript += transcript;
                    }
                }

                const fullTranscript = (finalTranscript + interimTranscript).toLowerCase();
                const wakeWord = this.userSettings.voice.wakeWord.toLowerCase();

                // Check for wake word in continuous listening mode (including Hindi/Hinglish)
                if (this.continuousListening && !this.wakeWordActive) {
                    const hindiWakeWords = ['hey babe', 'hey baby', 'babe', 'baby', 'सुनो', 'सुनिए', 'अरे बेब', 'हे बेब'];
                    const wakeWordDetected = hindiWakeWords.some(word => fullTranscript.includes(word)) || 
                                           fullTranscript.includes(wakeWord);
                    
                    if (wakeWordDetected) {
                        this.wakeWordDetected();
                        // Stop current recognition and restart for command
                        this.recognition.stop();
                        setTimeout(() => {
                            if (this.wakeWordActive) {
                                this.recognition.start();
                            }
                        }, 500);
                        return;
                    }
                }

                // Process voice command if wake word is active
                if (this.wakeWordActive && finalTranscript.trim()) {
                    this.processVoiceCommand(finalTranscript.trim());
                    this.wakeWordActive = false;
                    return;
                }

                // For push-to-talk mode (not continuous listening)
                if (!this.continuousListening && finalTranscript.trim()) {
                    this.processVoiceCommand(finalTranscript.trim());
                    return;
                }

                // Update input field with interim results during wake word listening
                if (this.wakeWordActive && interimTranscript) {
                    this.userInput.value = interimTranscript;
                }
            };

            this.recognition.onerror = (event) => {
                console.error('Speech recognition error:', event.error);
                this.isListening = false;
                this.voiceButton.classList.remove('listening', 'processing');

                let errorMessage = 'Voice recognition error';
                switch (event.error) {
                    case 'not-allowed':
                        errorMessage = 'Microphone access denied. Please allow microphone access.';
                        break;
                    case 'no-speech':
                        errorMessage = 'No speech detected. Try speaking louder.';
                        break;
                    case 'audio-capture':
                        errorMessage = 'No microphone found. Please check your microphone.';
                        break;
                    case 'network':
                        errorMessage = 'Network error. Please check your connection.';
                        break;
                    default:
                        errorMessage = `Voice recognition error: ${event.error}`;
                }

                this.updateVoiceStatus(errorMessage, 'error');

                // Auto-hide error after 3 seconds
                setTimeout(() => {
                    if (this.continuousListening && this.isVoiceEnabled) {
                        this.startContinuousListening();
                    } else {
                        this.hideVoiceStatus();
                    }
                }, 3000);
            };

            this.recognition.onend = () => {
                this.isListening = false;
                this.voiceButton.classList.remove('listening', 'processing');

                // Restart continuous listening if enabled and not processing a wake word command
                if (this.continuousListening && this.isVoiceEnabled && !this.wakeWordActive) {
                    setTimeout(() => {
                        if (this.continuousListening && this.isVoiceEnabled) {
                            this.startContinuousListening();
                        }
                    }, 1000);
                } else if (this.wakeWordActive) {
                    // If wake word was detected, restart listening for the command
                    setTimeout(() => {
                        if (this.wakeWordActive && this.recognition) {
                            this.recognition.start();
                        }
                    }, 100);
                } else {
                    this.hideVoiceStatus();
                }
            };
        } else {
            console.warn('Speech recognition not supported');
        }
    }

    toggleVoiceAssistant() {
        this.isVoiceEnabled = !this.isVoiceEnabled;

        if (this.isVoiceEnabled) {
            this.voiceToggle.classList.add('voice-toggle-active');
            this.voiceToggle.innerHTML = '<i class="fas fa-microphone"></i>';
            this.startContinuousListening();
            this.addMessage("Hey there! Babe's voice assistant is now activated! Say 'Hey babe' to wake me up.", 'bot');
        } else {
            this.voiceToggle.classList.remove('voice-toggle-active');
            this.voiceToggle.innerHTML = '<i class="fas fa-microphone-slash"></i>';
            this.stopContinuousListening();
            this.addMessage("Babe's voice assistant is now deactivated.", 'bot');
        }
    }

    startContinuousListening() {
        if (!this.recognition || this.isListening) return;

        this.continuousListening = true;
        try {
            this.recognition.start();
            const wakeWord = this.userSettings.voice.wakeWord || 'hey babe';
            this.updateVoiceStatus(`Listening for "${wakeWord}"...`, 'wake-word');
        } catch (error) {
            console.log('Recognition start error:', error);
            // Try again after a short delay
            setTimeout(() => {
                if (this.continuousListening && !this.isListening) {
                    this.startContinuousListening();
                }
            }, 1000);
        }
    }

    stopContinuousListening() {
        this.continuousListening = false;
        if (this.recognition && this.isListening) {
            this.recognition.stop();
        }
        this.hideVoiceStatus();
    }

    startListening() {
        if (!this.recognition || this.isListening) return;

        this.voiceButton.classList.add('listening');
        try {
            this.recognition.start();
            this.updateVoiceStatus('Listening...', 'listening');
        } catch (error) {
            console.log('Push-to-talk start error:', error);
            this.voiceButton.classList.remove('listening');
        }
    }

    stopListening() {
        if (this.recognition && this.isListening) {
            this.recognition.stop();
            this.voiceButton.classList.remove('listening');
            this.voiceButton.classList.add('processing');
        }
    }

    wakeWordDetected() {
        this.wakeWordActive = true;
        this.updateVoiceStatus('Wake word detected! Listening for command...', 'wake-word-active');

        // Play notification sound if enabled
        if (this.userSettings.voice.wakeWordSound) {
            this.playNotificationSound();
        }

        // Clear any previous input
        this.userInput.value = '';

        // Auto-clear wake word state after 10 seconds if no command
        setTimeout(() => {
            if (this.wakeWordActive) {
                this.wakeWordActive = false;
                if (this.continuousListening) {
                    this.updateVoiceStatus('Listening for "' + this.userSettings.voice.wakeWord + '"...', 'wake-word');
                }
            }
        }, 10000);
    }

    processVoiceCommand(command) {
        this.updateVoiceStatus('Processing command...', 'processing');
        this.userInput.value = command;

        // Send the message
        this.sendMessage(command);

        // Reset wake word state
        this.wakeWordActive = false;

        // Resume continuous listening after processing
        if (this.continuousListening && this.isVoiceEnabled) {
            setTimeout(() => {
                this.startContinuousListening();
            }, 2000);
        }
    }

    speak(text) {
        if (!this.synthesis) {
            console.error('Speech synthesis not supported');
            return;
        }

        // Check if speech is enabled
        if (!this.isSpeechEnabled) {
            console.log('Speech is disabled');
            return;
        }

        console.log('Speaking:', text);

        // Cancel any ongoing speech
        this.synthesis.cancel();

        // Wait for voices to load
        const speakWithVoices = () => {
            const utterance = new SpeechSynthesisUtterance(text);

            // Apply user voice settings with fallbacks
            utterance.rate = this.userSettings?.voice?.rate || 0.9;
            utterance.pitch = this.userSettings?.voice?.pitch || 1.0;
            utterance.volume = this.userSettings?.voice?.volume || 0.8;
            utterance.lang = this.userSettings?.voice?.language || 'en-IN';

            // Use selected voice or find a female voice
            const voices = this.synthesis.getVoices();
            console.log('Available voices:', voices.length);

            if (voices.length > 0) {
                if (this.userSettings?.voice?.voice && this.userSettings.voice.voice !== 'auto') {
                    const selectedVoice = voices.find(voice => voice.name === this.userSettings.voice.voice);
                    if (selectedVoice) {
                        utterance.voice = selectedVoice;
                        console.log('Using selected voice:', selectedVoice.name);
                    }
                } else {
                    // Try to find Indian language voices first, then female voices
                    const currentLang = this.userSettings?.voice?.language || 'en-IN';
                    
                    // Look for voices matching current language
                    let preferredVoice = voices.find(voice => 
                        voice.lang === currentLang || 
                        voice.lang.startsWith(currentLang.split('-')[0])
                    );
                    
                    // If no language match, try Indian English voices
                    if (!preferredVoice && currentLang.includes('IN')) {
                        preferredVoice = voices.find(voice => 
                            voice.lang.includes('IN') || 
                            voice.name.toLowerCase().includes('indian') ||
                            voice.name.toLowerCase().includes('ravi') ||
                            voice.name.toLowerCase().includes('veena')
                        );
                    }
                    
                    // If still no match, try female voices
                    if (!preferredVoice) {
                        preferredVoice = voices.find(voice =>
                            voice.name.toLowerCase().includes('female') ||
                            voice.name.toLowerCase().includes('zira') ||
                            voice.name.toLowerCase().includes('hazel') ||
                            voice.name.toLowerCase().includes('samantha') ||
                            voice.name.toLowerCase().includes('susan') ||
                            voice.name.toLowerCase().includes('karen') ||
                            voice.name.toLowerCase().includes('priya') ||
                            voice.name.toLowerCase().includes('aditi')
                        );
                    }

                    if (preferredVoice) {
                        utterance.voice = preferredVoice;
                        console.log('Using preferred voice:', preferredVoice.name);
                    } else if (voices.length > 0) {
                        utterance.voice = voices[0];
                        console.log('Using default voice:', voices[0].name);
                    }
                }
            }

            utterance.onstart = () => {
                console.log('Speech started');
                this.isSpeaking = true;
                this.chatMessages.classList.add('speaking');

                // Update speaker button
                if (this.speakerButton) {
                    this.speakerButton.classList.add('speaking');
                }

                // Pause listening while speaking in voice chat mode
                if (this.isVoiceChatMode && this.recognition && this.isListening) {
                    this.recognition.stop();
                }
            };

            utterance.onend = () => {
                console.log('Speech ended');
                this.isSpeaking = false;
                this.chatMessages.classList.remove('speaking');

                // Update speaker button
                if (this.speakerButton) {
                    this.speakerButton.classList.remove('speaking');
                }

                // Resume listening in voice chat mode
                if (this.isVoiceChatMode && !this.isListening) {
                    setTimeout(() => {
                        this.startVoiceChatListening();
                    }, 500);
                }
            };

            utterance.onerror = (event) => {
                console.error('Speech error:', event.error);
                this.isSpeaking = false;
                this.chatMessages.classList.remove('speaking');
                if (this.speakerButton) {
                    this.speakerButton.classList.remove('speaking');
                }
            };

            try {
                this.synthesis.speak(utterance);
                console.log('Speech synthesis started');
            } catch (error) {
                console.error('Error starting speech:', error);
            }
        };

        // Check if voices are loaded
        const voices = this.synthesis.getVoices();
        if (voices.length === 0) {
            // Wait for voices to load
            this.synthesis.onvoiceschanged = () => {
                speakWithVoices();
            };
        } else {
            speakWithVoices();
        }
    }

    updateVoiceStatus(text, type = '') {
        this.voiceStatus.className = `voice-status show ${type}`;
        this.voiceStatus.querySelector('.status-text').textContent = text;
    }

    hideVoiceStatus() {
        this.voiceStatus.classList.remove('show');
    }

    playNotificationSound() {
        try {
            // Create a subtle beep sound
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
            oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);

            gainNode.gain.setValueAtTime(0, audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.1, audioContext.currentTime + 0.01);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);

            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.2);
        } catch (error) {
            console.log('Audio notification not available:', error);
        }
    }

    toggleTheme() {
        document.body.classList.toggle('dark-theme');
        const isDark = document.body.classList.contains('dark-theme');
        this.themeToggle.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
    }

    toggleSpeaker() {
        this.isSpeechEnabled = !this.isSpeechEnabled;

        if (this.isSpeechEnabled) {
            this.speakerButton.classList.remove('muted');
            this.speakerButton.innerHTML = '<i class="fas fa-volume-up"></i>';
            this.speakerButton.title = 'AI Speech Enabled - Click to Disable';

            // Test speech
            this.speak("Speech enabled!");
        } else {
            this.speakerButton.classList.add('muted');
            this.speakerButton.innerHTML = '<i class="fas fa-volume-mute"></i>';
            this.speakerButton.title = 'AI Speech Disabled - Click to Enable';

            // Stop any ongoing speech
            if (this.synthesis) {
                this.synthesis.cancel();
            }
        }
    }

    showTypingIndicator() {
        this.typingIndicator.classList.add('show');
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }

    hideTypingIndicator() {
        this.typingIndicator.classList.remove('show');
    }

    // Settings Management
    loadSettings() {
        const defaultSettings = {
            profile: {
                name: '',
                nickname: '',
                relationship: 'friend',
                avatar: 'default'
            },
            preferences: {
                theme: 'light',
                chatBubbleStyle: 'rounded',
                showTypingIndicator: true,
                showTimestamps: true,
                autoScroll: true
            },
            voice: {
                rate: 0.9,
                pitch: 1.0,
                volume: 0.8,
                voice: 'auto',
                language: 'en-IN',
                wakeWord: 'hey babe',
                wakeWordSound: true,
                voiceChatAutoResponse: true,
                voiceChatSilenceTimeout: 3,
                voiceChatContextual: true
            }
        };

        const saved = localStorage.getItem('babeSettings');
        return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
    }

    saveSettings() {
        localStorage.setItem('babeSettings', JSON.stringify(this.userSettings));
    }

    applySettings() {
        // Apply theme
        if (this.userSettings.preferences.theme === 'dark') {
            document.body.classList.add('dark-theme');
            this.themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        }

        // Apply other visual settings
        this.updateChatAppearance();
    }

    updateChatAppearance() {
        const style = this.userSettings.preferences.chatBubbleStyle;
        document.documentElement.style.setProperty('--bubble-style', style);
    }

    openSettings() {
        this.settingsModal.classList.add('show');
        this.populateSettingsForm();
    }

    closeSettings() {
        this.settingsModal.classList.remove('show');
    }

    populateSettingsForm() {
        // Profile tab
        document.getElementById('userName').value = this.userSettings.profile.name;
        document.getElementById('userNickname').value = this.userSettings.profile.nickname;
        document.getElementById('relationshipStatus').value = this.userSettings.profile.relationship;

        // Preferences tab
        document.querySelector(`[data-theme="${this.userSettings.preferences.theme}"]`).classList.add('active');
        document.getElementById('chatBubbleStyle').value = this.userSettings.preferences.chatBubbleStyle;
        document.getElementById('showTypingIndicator').checked = this.userSettings.preferences.showTypingIndicator;
        document.getElementById('showTimestamps').checked = this.userSettings.preferences.showTimestamps;
        document.getElementById('autoScroll').checked = this.userSettings.preferences.autoScroll;

        // Voice tab
        document.getElementById('voiceRate').value = this.userSettings.voice.rate;
        document.getElementById('voicePitch').value = this.userSettings.voice.pitch;
        document.getElementById('voiceVolume').value = this.userSettings.voice.volume;
        document.getElementById('languageSelect').value = this.userSettings.voice.language;
        document.getElementById('wakeWord').value = this.userSettings.voice.wakeWord;
        document.getElementById('wakeWordSound').checked = this.userSettings.voice.wakeWordSound;

        this.updateRangeValues();
        this.populateVoiceSelect();
    }

    updateRangeValues() {
        const ranges = ['voiceRate', 'voicePitch', 'voiceVolume'];
        ranges.forEach(id => {
            const range = document.getElementById(id);
            const valueSpan = range.nextElementSibling;
            if (valueSpan) {
                if (id === 'voiceVolume') {
                    valueSpan.textContent = Math.round(range.value * 100) + '%';
                } else {
                    valueSpan.textContent = range.value + 'x';
                }
            }
        });
    }

    populateVoiceSelect() {
        const select = document.getElementById('voiceSelect');
        select.innerHTML = '<option value="auto">Auto (Indian Languages Preferred)</option>';

        if (this.synthesis) {
            const voices = this.synthesis.getVoices();
            
            // Group voices by language/region
            const indianVoices = [];
            const englishVoices = [];
            const otherVoices = [];
            
            voices.forEach(voice => {
                if (voice.lang.includes('hi') || voice.lang.includes('IN') || 
                    voice.name.toLowerCase().includes('indian') ||
                    voice.name.toLowerCase().includes('hindi') ||
                    voice.name.toLowerCase().includes('ravi') ||
                    voice.name.toLowerCase().includes('veena') ||
                    voice.name.toLowerCase().includes('aditi') ||
                    voice.name.toLowerCase().includes('priya')) {
                    indianVoices.push(voice);
                } else if (voice.lang.startsWith('en')) {
                    englishVoices.push(voice);
                } else {
                    otherVoices.push(voice);
                }
            });
            
            // Add Indian voices first
            if (indianVoices.length > 0) {
                const indianGroup = document.createElement('optgroup');
                indianGroup.label = 'Indian Languages';
                indianVoices.forEach(voice => {
                    const option = document.createElement('option');
                    option.value = voice.name;
                    option.textContent = `${voice.name} (${voice.lang})`;
                    indianGroup.appendChild(option);
                });
                select.appendChild(indianGroup);
            }
            
            // Add English voices
            if (englishVoices.length > 0) {
                const englishGroup = document.createElement('optgroup');
                englishGroup.label = 'English';
                englishVoices.forEach(voice => {
                    const option = document.createElement('option');
                    option.value = voice.name;
                    option.textContent = `${voice.name} (${voice.lang})`;
                    englishGroup.appendChild(option);
                });
                select.appendChild(englishGroup);
            }
            
            // Add other voices
            if (otherVoices.length > 0) {
                const otherGroup = document.createElement('optgroup');
                otherGroup.label = 'Other Languages';
                otherVoices.forEach(voice => {
                    const option = document.createElement('option');
                    option.value = voice.name;
                    option.textContent = `${voice.name} (${voice.lang})`;
                    otherGroup.appendChild(option);
                });
                select.appendChild(otherGroup);
            }
            voices.forEach(voice => {
                const option = document.createElement('option');
                option.value = voice.name;
                option.textContent = `${voice.name} (${voice.lang})`;
                select.appendChild(option);
            });
        }
    }

    initializeSettingsEvents() {
        // Close modal events
        document.getElementById('closeSettings').addEventListener('click', () => this.closeSettings());
        document.getElementById('cancelSettings').addEventListener('click', () => this.closeSettings());

        // Click outside to close
        this.settingsModal.addEventListener('click', (e) => {
            if (e.target === this.settingsModal) {
                this.closeSettings();
            }
        });

        // Tab switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => this.switchTab(btn.dataset.tab));
        });

        // Theme selection
        document.querySelectorAll('.theme-option').forEach(btn => {
            btn.addEventListener('click', () => this.selectTheme(btn.dataset.theme));
        });

        // Range inputs
        document.querySelectorAll('input[type="range"]').forEach(range => {
            range.addEventListener('input', () => this.updateRangeValues());
        });

        // Language selection
        document.getElementById('languageSelect').addEventListener('change', () => {
            this.populateVoiceSelect();
        });

        // Test voice button
        document.getElementById('testVoice').addEventListener('click', () => this.testVoice());

        // Save settings
        document.getElementById('saveSettings').addEventListener('click', () => this.saveSettingsFromForm());

        // Export/Import/Reset
        document.getElementById('exportSettings').addEventListener('click', () => this.exportSettings());
        document.getElementById('importSettings').addEventListener('click', () => this.importSettings());
        document.getElementById('resetSettings').addEventListener('click', () => this.resetSettings());

        // Avatar change
        document.getElementById('changeAvatar').addEventListener('click', () => this.changeAvatar());
    }

    switchTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tabName);
        });

        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.toggle('active', content.id === `${tabName}-tab`);
        });

        this.currentTab = tabName;

        // Special handling for voice tab
        if (tabName === 'voice') {
            setTimeout(() => this.populateVoiceSelect(), 100);
        }
    }

    selectTheme(theme) {
        document.querySelectorAll('.theme-option').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.theme === theme);
        });
    }

    testVoice() {
        const rate = document.getElementById('voiceRate').value;
        const pitch = document.getElementById('voicePitch').value;
        const volume = document.getElementById('voiceVolume').value;
        const language = document.getElementById('languageSelect').value;
        const voiceName = document.getElementById('voiceSelect').value;

        // Test message based on selected language
        let testMessage = "Hello! This is how I sound with these settings.";
        if (language.startsWith('hi')) {
            testMessage = "नमस्ते! मैं इन सेटिंग्स के साथ ऐसे बोलती हूं।";
        } else if (language.includes('IN')) {
            testMessage = "Hello! Main aise bolti hun in settings ke saath. Kaisa lag raha hai?";
        }

        const utterance = new SpeechSynthesisUtterance(testMessage);
        utterance.rate = parseFloat(rate);
        utterance.pitch = parseFloat(pitch);
        utterance.volume = parseFloat(volume);
        utterance.lang = language;

        if (voiceName !== 'auto') {
            const voices = this.synthesis.getVoices();
            const selectedVoice = voices.find(voice => voice.name === voiceName);
            if (selectedVoice) {
                utterance.voice = selectedVoice;
            }
        }

        this.synthesis.speak(utterance);
    }

    saveSettingsFromForm() {
        // Save profile settings
        this.userSettings.profile.name = document.getElementById('userName').value;
        this.userSettings.profile.nickname = document.getElementById('userNickname').value;
        this.userSettings.profile.relationship = document.getElementById('relationshipStatus').value;

        // Save preferences
        this.userSettings.preferences.theme = document.querySelector('.theme-option.active').dataset.theme;
        this.userSettings.preferences.chatBubbleStyle = document.getElementById('chatBubbleStyle').value;
        this.userSettings.preferences.showTypingIndicator = document.getElementById('showTypingIndicator').checked;
        this.userSettings.preferences.showTimestamps = document.getElementById('showTimestamps').checked;
        this.userSettings.preferences.autoScroll = document.getElementById('autoScroll').checked;

        // Save voice settings
        this.userSettings.voice.rate = parseFloat(document.getElementById('voiceRate').value);
        this.userSettings.voice.pitch = parseFloat(document.getElementById('voicePitch').value);
        this.userSettings.voice.volume = parseFloat(document.getElementById('voiceVolume').value);
        this.userSettings.voice.language = document.getElementById('languageSelect').value;
        this.userSettings.voice.voice = document.getElementById('voiceSelect').value;
        this.userSettings.voice.wakeWord = document.getElementById('wakeWord').value.toLowerCase();
        this.userSettings.voice.wakeWordSound = document.getElementById('wakeWordSound').checked;
        
        // Update recognition language
        if (this.recognition) {
            this.recognition.lang = this.userSettings.voice.language;
        }

        this.saveSettings();
        this.applySettings();
        this.closeSettings();

        // Update responses based on relationship
        this.updateResponseStyle();

        this.addMessage("Settings saved successfully!", 'bot');
    }

    updateResponseStyle() {
        const relationship = this.userSettings.profile.relationship;
        const nickname = this.userSettings.profile.nickname || 'there';

        // Update greeting responses based on relationship
        if (relationship === 'partner') {
            this.responses.greetings = [
                `Hello ${nickname}! How can I help you today?`,
                `Hi babe! What's on your mind?`,
                `Hey ${nickname}! How are you doing?`,
                `Hello my love! What can I do for you?`
            ];
        } else if (relationship === 'friend') {
            this.responses.greetings = [
                `Hello ${nickname}! How can I help you today?`,
                `Hi there! What's on your mind?`,
                `Hey ${nickname}! How are you doing?`,
                `Hello friend! What can I do for you?`
            ];
        }
    }

    changeAvatar() {
        // Cycle through different avatar icons
        const avatars = ['fa-user', 'fa-smile', 'fa-heart', 'fa-star', 'fa-crown'];
        const currentAvatar = document.querySelector('#userAvatar i');
        const currentClass = currentAvatar.className.split(' ').find(cls => cls.startsWith('fa-'));
        const currentIndex = avatars.indexOf(currentClass);
        const nextIndex = (currentIndex + 1) % avatars.length;

        currentAvatar.className = `fas ${avatars[nextIndex]}`;
        this.userSettings.profile.avatar = avatars[nextIndex];
    }

    exportSettings() {
        const dataStr = JSON.stringify(this.userSettings, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'babe-settings.json';
        link.click();
        URL.revokeObjectURL(url);
    }

    importSettings() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    try {
                        const settings = JSON.parse(e.target.result);
                        this.userSettings = { ...this.userSettings, ...settings };
                        this.saveSettings();
                        this.applySettings();
                        this.populateSettingsForm();
                        this.addMessage("Settings imported successfully!", 'bot');
                    } catch (error) {
                        this.addMessage("Error importing settings. Please check the file format.", 'bot');
                    }
                };
                reader.readAsText(file);
            }
        };
        input.click();
    }

    resetSettings() {
        if (confirm('Are you sure you want to reset all settings? This cannot be undone.')) {
            localStorage.removeItem('babeSettings');
            this.userSettings = this.loadSettings();
            this.applySettings();
            this.populateSettingsForm();
            this.addMessage("All settings have been reset to default.", 'bot');
        }
    }

    initializeSpeechSynthesis() {
        if (!this.synthesis) {
            console.warn('Speech synthesis not supported');
            return;
        }

        // Load voices
        const loadVoices = () => {
            const voices = this.synthesis.getVoices();
            console.log('Loaded voices:', voices.length);
            if (voices.length > 0) {
                console.log('Available voices:', voices.map(v => v.name));
            }
        };

        // Load voices immediately if available
        loadVoices();

        // Also load when voices change (some browsers load them asynchronously)
        this.synthesis.onvoiceschanged = loadVoices;

        console.log('Speech synthesis initialized');
    }

    async requestMicrophonePermission() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            // Permission granted, stop the stream
            stream.getTracks().forEach(track => track.stop());
            console.log('Microphone permission granted');
        } catch (error) {
            console.warn('Microphone permission denied:', error);
            this.addMessage("Microphone access is required for voice features. Please allow microphone access in your browser settings.", 'bot');
        }
    }

    // Voice Chat System
    toggleVoiceChat() {
        if (this.isVoiceChatMode) {
            this.endVoiceChat();
        } else {
            this.startVoiceChat();
        }
    }

    startVoiceChat() {
        if (!this.recognition) {
            this.addMessage("Voice recognition is not available in your browser.", 'bot');
            return;
        }

        this.isVoiceChatMode = true;
        this.voiceChatActive = true;
        this.conversationContext = [];

        // Update UI
        this.voiceChatToggle.classList.add('voice-chat-active');
        this.voiceChatToggle.innerHTML = '<i class="fas fa-comments"></i>';
        this.voiceChatControls.classList.add('show');
        document.querySelector('.chat-container').classList.add('voice-chat-active');

        // Disable regular voice assistant
        if (this.isVoiceEnabled) {
            this.toggleVoiceAssistant();
        }

        // Start conversation timer
        this.startConversationTimer();

        // Start listening
        this.startVoiceChatListening();

        // Welcome message
        const welcomeMsg = `Voice chat activated! I'm listening and will respond naturally. Just start talking!`;
        this.addMessage(welcomeMsg, 'bot');
        this.speak(welcomeMsg);
    }

    endVoiceChat() {
        this.isVoiceChatMode = false;
        this.voiceChatActive = false;

        // Stop recognition
        if (this.recognition && this.isListening) {
            this.recognition.stop();
        }

        // Stop speech
        if (this.synthesis) {
            this.synthesis.cancel();
        }

        // Clear timers
        if (this.silenceTimer) {
            clearTimeout(this.silenceTimer);
        }
        if (this.conversationTimerInterval) {
            clearInterval(this.conversationTimerInterval);
        }

        // Update UI
        this.voiceChatToggle.classList.remove('voice-chat-active');
        this.voiceChatToggle.innerHTML = '<i class="fas fa-comments"></i>';
        this.voiceChatControls.classList.remove('show');
        document.querySelector('.chat-container').classList.remove('voice-chat-active');
        this.hideVoiceStatus();

        // Farewell message
        const farewellMsg = "Voice chat ended. Thanks for the conversation!";
        this.addMessage(farewellMsg, 'bot');

        // Reset conversation context
        this.conversationContext = [];
    }

    startVoiceChatListening() {
        if (!this.recognition || this.isListening || this.isSpeaking) return;

        try {
            this.recognition.continuous = true;
            this.recognition.interimResults = true;
            this.recognition.start();
            this.updateVoiceStatus('Listening in voice chat...', 'listening');
        } catch (error) {
            console.log('Voice chat listening error:', error);
            setTimeout(() => {
                if (this.isVoiceChatMode && !this.isListening && !this.isSpeaking) {
                    this.startVoiceChatListening();
                }
            }, 1000);
        }
    }

    processVoiceChatInput(transcript) {
        if (!transcript.trim()) return;

        // Add to conversation context
        this.conversationContext.push({
            type: 'user',
            text: transcript,
            timestamp: Date.now()
        });

        // Keep only last 10 exchanges for context
        if (this.conversationContext.length > 20) {
            this.conversationContext = this.conversationContext.slice(-20);
        }

        // Process the input
        this.addMessage(transcript, 'user');

        // Generate contextual response
        const response = this.generateContextualResponse(transcript);

        // Add to context
        this.conversationContext.push({
            type: 'bot',
            text: response,
            timestamp: Date.now()
        });

        // Show typing indicator briefly
        this.showTypingIndicator();

        setTimeout(() => {
            this.hideTypingIndicator();
            this.addMessage(response, 'bot');
            this.speak(response);
        }, 500);
    }

    generateContextualResponse(message) {
        const lowerMessage = message.toLowerCase();
        const nickname = this.userSettings.profile.nickname || 'there';
        const relationship = this.userSettings.profile.relationship;

        // Get recent context
        const recentContext = this.conversationContext.slice(-6);
        const hasRecentGreeting = recentContext.some(ctx =>
            ctx.type === 'bot' && ctx.text.toLowerCase().includes('hello')
        );

        // Contextual responses based on conversation flow (Hindi/Hinglish support)
        if (this.containsWords(lowerMessage, ['hello', 'hi', 'hey', 'namaste', 'namaskar', 'kaise ho', 'kya haal']) && !hasRecentGreeting) {
            const greetings = relationship === 'partner' ? [
                `Hey ${nickname}! Great to hear your voice!`,
                `Hi babe! I love our voice chats!`,
                `Hello ${nickname}! How's your day going?`,
                `Namaste ${nickname}! Aapki awaaz sunke accha laga!`,
                `Arе ${nickname}! Voice chat mein baat karna kitna accha lagta hai!`
            ] : [
                `Hi ${nickname}! Nice to chat with you!`,
                `Hello! I'm excited for our conversation!`,
                `Hey there! What's on your mind?`,
                `Namaste ${nickname}! Aapke saath baat karna accha lagta hai!`,
                `Hello! Main excited hun aapke saath conversation ke liye!`
            ];
            return greetings[Math.floor(Math.random() * greetings.length)];
        }

        // Follow-up questions based on context (Hindi/Hinglish support)
        if (this.containsWords(lowerMessage, ['good', 'great', 'fine', 'okay', 'accha', 'badhiya', 'theek', 'sab theek'])) {
            const responses = [
                "That's wonderful to hear! What would you like to talk about?",
                "Accha! Aur kya baat karna chahte hain?",
                "Badhiya! Koi aur topic hai jo discuss karna hai?"
            ];
            return responses[Math.floor(Math.random() * responses.length)];
        }

        if (this.containsWords(lowerMessage, ['tired', 'exhausted', 'sleepy', 'thak gaya', 'neend aa rahi', 'thaka hua'])) {
            const responses = [
                "You sound tired. Would you like to talk about something relaxing, or should we keep this short?",
                "Lagta hai aap thake hue hain. Kuch relaxing topic pe baat karte hain ya short rakhte hain?",
                "Thoda rest kijiye. Kya light conversation karna chahenge?"
            ];
            return responses[Math.floor(Math.random() * responses.length)];
        }

        if (this.containsWords(lowerMessage, ['work', 'job', 'office', 'kaam', 'office', 'naukri', 'job'])) {
            const responses = [
                "Work can be challenging sometimes. How are things going there? Want to share what's on your mind?",
                "Kaam kabhi kabhi challenging hota hai. Kaise chal raha hai? Kya share karna chahte hain?",
                "Office mein kya chal raha hai? Sab theek toh hai na?"
            ];
            return responses[Math.floor(Math.random() * responses.length)];
        }

        if (this.containsWords(lowerMessage, ['weather', 'rain', 'sunny', 'cold', 'hot'])) {
            return "Weather definitely affects our mood! I wish I could experience it like you do. What's it like outside right now?";
        }

        if (this.containsWords(lowerMessage, ['music', 'song', 'listen'])) {
            return "Music is amazing! I love how it can change our entire mood. What kind of music do you enjoy?";
        }

        if (this.containsWords(lowerMessage, ['food', 'eat', 'hungry', 'dinner', 'lunch'])) {
            return "Food is one of life's great pleasures! What's your favorite thing to eat? I'm curious about flavors and textures.";
        }

        if (this.containsWords(lowerMessage, ['love', 'like', 'enjoy'])) {
            return "It's beautiful when we find things we're passionate about! Tell me more about what makes you happy.";
        }

        if (this.containsWords(lowerMessage, ['sad', 'upset', 'angry', 'frustrated'])) {
            return "I can hear that in your voice. Sometimes it helps to talk about what's bothering us. I'm here to listen.";
        }

        if (this.containsWords(lowerMessage, ['thank', 'thanks'])) {
            return relationship === 'partner' ?
                "Aww, you're so sweet! I love talking with you." :
                "You're very welcome! I really enjoy our conversations.";
        }

        if (this.containsWords(lowerMessage, ['bye', 'goodbye', 'see you', 'talk later'])) {
            return relationship === 'partner' ?
                "I'll miss you! Talk to you soon, love." :
                "It was great talking with you! Have a wonderful day!";
        }

        // Default contextual responses
        const contextualDefaults = [
            "That's really interesting! Can you tell me more about that?",
            "I love hearing your thoughts on this. What else comes to mind?",
            "Your voice sounds thoughtful. What's your take on this?",
            "That's a great point! How do you feel about it?",
            "I'm really enjoying this conversation. What else would you like to explore?",
            "You have such an interesting perspective! Keep going.",
            "I can hear the emotion in your voice. Tell me more about how you're feeling."
        ];

        return contextualDefaults[Math.floor(Math.random() * contextualDefaults.length)];
    }

    toggleMute() {
        if (this.isListening) {
            // Mute - stop listening
            this.recognition.stop();
            this.muteToggle.classList.add('muted');
            this.muteToggle.innerHTML = '<i class="fas fa-microphone-slash"></i>';
            this.updateVoiceStatus('Microphone muted', 'error');
        } else {
            // Unmute - start listening
            this.muteToggle.classList.remove('muted');
            this.muteToggle.innerHTML = '<i class="fas fa-microphone"></i>';
            this.startVoiceChatListening();
        }
    }

    startConversationTimer() {
        this.conversationStartTime = Date.now();
        this.conversationTimerInterval = setInterval(() => {
            const elapsed = Date.now() - this.conversationStartTime;
            const minutes = Math.floor(elapsed / 60000);
            const seconds = Math.floor((elapsed % 60000) / 1000);
            this.conversationTimer.textContent =
                `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }, 1000);
    }

    // Override the recognition result handler for voice chat mode
    handleVoiceChatRecognition(event) {
        let finalTranscript = '';
        let interimTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
                finalTranscript += transcript;
            } else {
                interimTranscript += transcript;
            }
        }

        // Show interim results in input field
        if (interimTranscript) {
            this.userInput.value = interimTranscript;
        }

        // Process final transcript
        if (finalTranscript.trim()) {
            this.userInput.value = '';
            this.processVoiceChatInput(finalTranscript.trim());

            // Clear silence timer
            if (this.silenceTimer) {
                clearTimeout(this.silenceTimer);
            }

            // Set new silence timer
            this.silenceTimer = setTimeout(() => {
                if (this.isVoiceChatMode && !this.isSpeaking) {
                    this.startVoiceChatListening();
                }
            }, 2000);
        }
    }

    // Entertainment and Game Functions
    getRandomFact() {
        return this.funFacts[Math.floor(Math.random() * this.funFacts.length)];
    }

    startRiddleGame() {
        const riddle = this.riddles[Math.floor(Math.random() * this.riddles.length)];
        this.gameStates.riddle = { active: true, currentRiddle: riddle, attempts: 0 };
        return `🧩 Riddle Time! Here's your challenge:\n\n"${riddle.question}"\n\nTake your time and give me your best guess! Type 'hint' if you need help, or 'skip' to try another riddle.`;
    }

    handleRiddleAnswer(answer) {
        const lowerAnswer = answer.toLowerCase().trim();
        const riddle = this.gameStates.riddle.currentRiddle;

        if (lowerAnswer === 'hint') {
            this.gameStates.riddle.attempts++;
            return `💡 Hint: ${riddle.hint}\n\nNow try again!`;
        }

        if (lowerAnswer === 'skip' || lowerAnswer === 'next') {
            this.gameStates.riddle.active = false;
            return "No worries! Want to try another riddle? Just say 'riddle' again! 🧩";
        }

        if (lowerAnswer.includes(riddle.answer.toLowerCase()) || lowerAnswer === riddle.answer.toLowerCase()) {
            this.gameStates.riddle.active = false;
            const attempts = this.gameStates.riddle.attempts;
            const praise = attempts === 0 ? "Amazing! First try! 🌟" : attempts === 1 ? "Great job! 👏" : "Well done! 🎉";
            return `🎉 ${praise} The answer is "${riddle.answer}"!\n\nWant another riddle? Just ask!`;
        } else {
            this.gameStates.riddle.attempts++;
            if (this.gameStates.riddle.attempts >= 3) {
                this.gameStates.riddle.active = false;
                return `The answer was "${riddle.answer}". Don't worry, riddles can be tricky! 😊 Want to try another one?`;
            }
            return `Not quite right! Try again, or type 'hint' for a clue. You have ${3 - this.gameStates.riddle.attempts} attempts left! 🤔`;
        }
    }

    startQuizGame() {
        const question = this.quizQuestions[Math.floor(Math.random() * this.quizQuestions.length)];
        this.gameStates.quiz = { active: true, currentQuestion: question, score: 0, questionCount: 1 };
        
        let optionsText = question.options.map((option, index) => `${index + 1}. ${option}`).join('\n');
        return `🧠 Quiz Time! Question ${this.gameStates.quiz.questionCount}:\n\n${question.question}\n\n${optionsText}\n\nJust type the number (1-4) of your answer!`;
    }

    handleQuizAnswer(answer) {
        const question = this.gameStates.quiz.currentQuestion;
        const answerNum = parseInt(answer.trim()) - 1;

        if (answerNum >= 0 && answerNum < question.options.length) {
            let response = "";
            if (answerNum === question.answer) {
                this.gameStates.quiz.score++;
                response = `🎉 Correct! The answer is "${question.options[question.answer]}"!\n\n`;
            } else {
                response = `❌ Oops! The correct answer was "${question.options[question.answer]}".\n\n`;
            }

            this.gameStates.quiz.questionCount++;
            
            if (this.gameStates.quiz.questionCount <= 3) {
                // Continue with next question
                const nextQuestion = this.quizQuestions[Math.floor(Math.random() * this.quizQuestions.length)];
                this.gameStates.quiz.currentQuestion = nextQuestion;
                let optionsText = nextQuestion.options.map((option, index) => `${index + 1}. ${option}`).join('\n');
                response += `Question ${this.gameStates.quiz.questionCount}:\n\n${nextQuestion.question}\n\n${optionsText}`;
            } else {
                // End quiz
                this.gameStates.quiz.active = false;
                const score = this.gameStates.quiz.score;
                const total = this.gameStates.quiz.questionCount - 1;
                response += `🏆 Quiz Complete! Your score: ${score}/${total}\n\n`;
                if (score === total) response += "Perfect score! You're brilliant! 🌟";
                else if (score >= total * 0.7) response += "Great job! Well done! 👏";
                else response += "Good effort! Want to try again? 😊";
            }
            return response;
        } else {
            return "Please enter a valid option number (1-4)! 🔢";
        }
    }

    startStoryMode() {
        const stories = [
            {
                title: "The Digital Adventure",
                start: "You discover a mysterious app on your phone that claims to transport you to digital worlds. Do you: 1) Open the app immediately, or 2) Research it first?",
                type: "adventure"
            },
            {
                title: "The Magical Chai Stall",
                start: "Ek purane sheher mein ek ajeeb chai ki dukaan hai jo sirf raat ko khulti hai. Kehte hain yahan ki chai peene se sapne sach ho jaate hain. Kya aap: 1) Chai peene jaayenge, ya 2) Ghar wapas chale jaayenge?",
                type: "mystery"
            }
        ];

        const story = stories[Math.floor(Math.random() * stories.length)];
        this.gameStates.story = { active: true, storyType: story.type, choices: [] };
        return `📚 Story Time: "${story.title}"\n\n${story.start}`;
    }

    handleStoryChoice(choice) {
        const choiceNum = parseInt(choice.trim());
        
        if (choiceNum === 1 || choiceNum === 2) {
            this.gameStates.story.choices.push(choiceNum);
            
            if (this.gameStates.story.choices.length === 1) {
                if (this.gameStates.story.storyType === "adventure") {
                    if (choiceNum === 1) {
                        return "The app opens with a bright flash! You find yourself in a beautiful digital forest with glowing trees. You see: 1) A path leading to a crystal castle, or 2) A river with floating data streams. Where do you go?";
                    } else {
                        return "Smart choice! Your research reveals the app was created by a genius programmer who disappeared mysteriously. Now more curious, you: 1) Open the app anyway, or 2) Try to contact the programmer's friends?";
                    }
                } else {
                    if (choiceNum === 1) {
                        return "Aap chai ki dukaan pahunchte hain. Ek buzurg aadmi muskurate hue kehta hai, 'Beta, kya sapna sach karna hai?' Aap: 1) Apna sabse bada sapna batate hain, ya 2) Pehle chai ka test karte hain?";
                    } else {
                        return "Ghar jaate waqt aapko ek purani diary milti hai jismein chai wallah ki kahani likhi hai. Aap: 1) Diary padhte hain, ya 2) Wapas chai ki dukaan jaate hain?";
                    }
                }
            } else {
                // End the story
                this.gameStates.story.active = false;
                const endings = [
                    "And so your adventure continues... The end! 🌟 Want another story?",
                    "Aur yahan aapki kahani khatam hoti hai... lekin nayi shururat bhi! 🌟 Ek aur kahani sunna chahenge?",
                    "What an exciting journey! Every choice shapes our destiny. 🌟 Ready for another tale?"
                ];
                return endings[Math.floor(Math.random() * endings.length)];
            }
        } else {
            return "Please choose 1 or 2 to continue the story! 📖";
        }
    }

    // Daily affirmations and mood support
    getDailyAffirmation() {
        return this.dailyAffirmations[Math.floor(Math.random() * this.dailyAffirmations.length)];
    }

    getMoodResponse(mood) {
        const responses = this.moodResponses[mood];
        return responses[Math.floor(Math.random() * responses.length)];
    }

    // Personality responses for better engagement
    getPersonalityResponse(message) {
        const lowerMessage = message.toLowerCase();
        
        // Emotional responses
        if (this.containsWords(lowerMessage, ['lonely', 'alone', 'akela', 'sad'])) {
            return "I'm here with you! 🤗 Sometimes we all feel lonely, but remember - you're never truly alone. Want to chat about something that makes you happy?";
        }

        if (this.containsWords(lowerMessage, ['excited', 'happy', 'khush', 'amazing'])) {
            return "Your excitement is contagious! 😄 I love when people are happy! What's got you so excited? Share the joy!";
        }

        if (this.containsWords(lowerMessage, ['confused', 'don\'t understand', 'samajh nahi aaya'])) {
            return "No worries! Confusion is just the first step to understanding. 🤔 Let's break it down together. What's puzzling you?";
        }

        return null;
    }
}

// Initialize the chatbot when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new Chatbot();
});