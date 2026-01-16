class AnimeVoiceAssistant {
    constructor() {
        this.recognition = null;
        this.synthesis = window.speechSynthesis;
        this.isListening = false;
        this.isSpeaking = false;
        this.utterance = null;
        
        // Hindi phrases database
        this.responses = {
            greeting: [
                "नमस्ते! मैं सकुरा हूँ। आप कैसे हैं?",
                "हैलो! मैं आपकी अनीमे सहायिका हूँ।",
                "नमस्कार! आपकी सेवा में उपस्थित हूँ।"
            ],
            time: [
                "अभी समय है {time}",
                "मेरी घड़ी के अनुसार {time} बजे हैं"
            ],
            joke: [
                "क्यों कंप्यूटर डॉक्टर के पास गया? क्योंकि उसे वायरस था!",
                "दो पेंसिलों की बातचीत: पहली पेंसिल - तुम कैसी हो? दूसरी पेंसिल - मैं ठीक हूँ, लेकिन मेरी नोंक टूट गई है!"
            ],
            weather: [
                "आज मौसम बहुत सुहावना है",
                "बाहर हल्की ठंड है, स्वेटर पहन लेना"
            ],
            story: [
                "एक समय की बात है, एक छोटा सा खरगोश था...",
                "दूर किसी पर्वत पर एक जादुई मंदिर था..."
            ],
            default: [
                "माफ कीजिए, मैं समझ नहीं पाई",
                "कृपया दोबारा बोलें",
                "मैं अभी यह काम नहीं कर सकती"
            ]
        };
        
        this.initialize();
    }
    
    initialize() {
        this.setupElements();
        this.setupSpeechRecognition();
        this.setupEventListeners();
        this.setupVoiceSynthesis();
        this.greetUser();
    }
    
    setupElements() {
        this.elements = {
            listenBtn: document.getElementById('listenBtn'),
            speakBtn: document.getElementById('speakBtn'),
            helpBtn: document.getElementById('helpBtn'),
            settingsBtn: document.getElementById('settingsBtn'),
            statusDot: document.getElementById('statusDot'),
            statusText: document.getElementById('statusText'),
            responseText: document.getElementById('responseText'),
            hindiText: document.getElementById('hindiText'),
            voiceText: document.getElementById('voiceText'),
            voiceWave: document.getElementById('voiceWave'),
            characterImage: document.getElementById('characterImage'),
            settingsModal: document.getElementById('settingsModal'),
            closeSettings: document.getElementById('closeSettings'),
            saveSettings: document.getElementById('saveSettings'),
            commandChips: document.querySelectorAll('.command-chip')
        };
    }
    
    setupSpeechRecognition() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        
        if (SpeechRecognition) {
            this.recognition = new SpeechRecognition();
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            this.recognition.lang = 'hi-IN';
            
            this.recognition.onstart = () => {
                this.isListening = true;
                this.updateStatus('सुन रही हूँ...', '#ffa500');
                this.elements.voiceWave.style.display = 'flex';
                this.playSound('start');
            };
            
            this.recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                this.processVoiceCommand(transcript);
            };
            
            this.recognition.onerror = (event) => {
                console.error('Recognition error:', event.error);
                this.updateStatus('त्रुटि', '#ff4757');
                this.speak("माफ कीजिए, मैं समझ नहीं पाई");
            };
            
            this.recognition.onend = () => {
                this.isListening = false;
                this.updateStatus('तैयार', '#50fa7b');
                this.elements.voiceWave.style.display = 'none';
            };
        } else {
            this.updateStatus('माइक समर्थन नहीं', '#ff4757');
            this.elements.listenBtn.disabled = true;
        }
    }
    
    setupVoiceSynthesis() {
        if (!this.synthesis) {
            console.warn('Speech synthesis not supported');
            this.elements.speakBtn.disabled = true;
        }
    }
    
    setupEventListeners() {
        // Listen button
        this.elements.listenBtn.addEventListener('click', () => {
            if (this.recognition && !this.isListening) {
                this.recognition.start();
            }
        });
        
        // Speak button
        this.elements.speakBtn.addEventListener('click', () => {
            if (!this.isSpeaking) {
                this.speakRandomGreeting();
            }
        });
        
        // Help button
        this.elements.helpBtn.addEventListener('click', () => {
            this.showHelp();
        });
        
        // Settings button
        this.elements.settingsBtn.addEventListener('click', () => {
            this.elements.settingsModal.style.display = 'flex';
        });
        
        // Close settings
        this.elements.closeSettings.addEventListener('click', () => {
            this.elements.settingsModal.style.display = 'none';
        });
        
        // Save settings
        this.elements.saveSettings.addEventListener('click', () => {
            this.saveSettings();
            this.elements.settingsModal.style.display = 'none';
            this.speak("सेटिंग सहेजी गई");
        });
        
        // Command chips
        this.elements.commandChips.forEach(chip => {
            chip.addEventListener('click', () => {
                const command = chip.textContent;
                this.processCommand(command);
            });
        });
        
        // Touch events for mobile
        this.elements.listenBtn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.elements.listenBtn.click();
        });
        
        // Handle speaking state
        this.synthesis.onstart = () => {
            this.isSpeaking = true;
            this.updateStatus('बोल रही हूँ...', '#ff6bcb');
            this.elements.characterImage.classList.add('speaking');
        };
        
        this.synthesis.onend = () => {
            this.isSpeaking = false;
            this.updateStatus('तैयार', '#50fa7b');
            this.elements.characterImage.classList.remove('speaking');
        };
    }
    
    updateStatus(text, color) {
        this.elements.statusText.textContent = text;
        this.elements.statusDot.style.background = color;
    }
    
    playSound(type) {
        const sound = document.getElementById(type === 'notification' ? 'notificationSound' : 'startSound');
        sound.currentTime = 0;
        sound.play().catch(e => console.log('Audio play failed:', e));
    }
    
    greetUser() {
        setTimeout(() => {
            this.speak("नमस्ते! मैं सकुरा हूँ। आपकी अनीमे सहायिका। मैं आपकी क्या सहायता कर सकती हूँ?");
        }, 1000);
    }
    
    speak(text) {
        if (!this.synthesis) return;
        
        if (this.utterance) {
            this.synthesis.cancel();
        }
        
        this.utterance = new SpeechSynthesisUtterance(text);
        this.utterance.lang = 'hi-IN';
        this.utterance.rate = parseFloat(document.getElementById('speedSelect')?.value) || 1;
        
        // Update display
        this.elements.responseText.textContent = text;
        this.elements.hindiText.textContent = text;
        
        this.synthesis.speak(this.utterance);
    }
    
    speakRandomGreeting() {
        const greetings = this.responses.greeting;
        const randomGreeting = greetings[Math.floor(Math.random() * greetings.length)];
        this.speak(randomGreeting);
    }
    
    processVoiceCommand(transcript) {
        this.elements.voiceText.textContent = `आपने कहा: "${transcript}"`;
        this.playSound('notification');
        
        // Process command
        this.processCommand(transcript);
    }
    
    processCommand(command) {
        let response = '';
        
        // Hindi command matching
        if (command.includes('नमस्ते') || command.includes('हैलो') || command.includes('हाय')) {
            response = this.responses.greeting[Math.floor(Math.random() * this.responses.greeting.length)];
        }
        else if (command.includes('समय') || command.includes('टाइम')) {
            const now = new Date();
            const time = now.toLocaleTimeString('hi-IN');
            response = this.responses.time[0].replace('{time}', time);
        }
        else if (command.includes('मजाक') || command.includes('जोक')) {
            response = this.responses.joke[Math.floor(Math.random() * this.responses.joke.length)];
        }
        else if (command.includes('मौसम') || command.includes('वेदर')) {
            response = this.responses.weather[Math.floor(Math.random() * this.responses.weather.length)];
        }
        else if (command.includes('कहानी') || command.includes('स्टोरी')) {
            response = this.responses.story[Math.floor(Math.random() * this.responses.story.length)];
        }
        else if (command.includes('गाना') || command.includes('संगीत')) {
            response = "माफ कीजिए, मैं अभी संगीत नहीं बजा सकती।";
        }
        else {
            response = this.responses.default[Math.floor(Math.random() * this.responses.default.length)];
        }
        
        this.speak(response);
    }
    
    showHelp() {
        const helpText = "आप ये कमांड बोल सकते हैं: नमस्ते, समय बताओ, मजाक सुनाओ, मौसम बताओ, कहानी सुनाओ";
        this.speak(helpText);
    }
    
    saveSettings() {
        const voiceType = document.getElementById('voiceSelect').value;
        const speed = document.getElementById('speedSelect').value;
        const autoListen = document.getElementById('autoListen').checked;
        
        localStorage.setItem('animeAssistant_voice', voiceType);
        localStorage.setItem('animeAssistant_speed', speed);
        localStorage.setItem('animeAssistant_autoListen', autoListen);
        
        // Apply settings
        if (this.utterance) {
            this.utterance.rate = parseFloat(speed);
        }
    }
    
    loadSettings() {
        const voiceType = localStorage.getItem('animeAssistant_voice') || 'female';
        const speed = localStorage.getItem('animeAssistant_speed') || '1';
        const autoListen = localStorage.getItem('animeAssistant_autoListen') === 'true';
        
        document.getElementById('voiceSelect').value = voiceType;
        document.getElementById('speedSelect').value = speed;
        document.getElementById('autoListen').checked = autoListen;
    }
}

// Initialize when page loads
window.addEventListener('DOMContentLoaded', () => {
    const assistant = new AnimeVoiceAssistant();
    window.assistant = assistant; // Make available globally
    
    // Load saved settings
    assistant.loadSettings();
    
    // Add service worker for PWA
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js')
            .then(reg => console.log('Service Worker registered'))
            .catch(err => console.log('Service Worker registration failed:', err));
    }
    
    // Prevent pull-to-refresh on mobile
    document.addEventListener('touchmove', (e) => {
        if (e.touches.length > 1) e.preventDefault();
    }, { passive: false });
});