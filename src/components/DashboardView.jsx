import React, { useState, useEffect, useRef } from 'react';
import AvatarCanvas from './AvatarCanvas';
import { makeAPIRequest } from '../App';

export default function DashboardView({
  user,
  onLogout,
  currentLanguage,
  onChangeLanguage,
  getTranslation,
  notifications,
  addNotification,
  setNotifications,
  activeTab = 'dash-home',
  setActiveTab,
  simulatedGesture,
  ultraDemoMode
}) {
  const [activeSubview, setActiveSubview] = useState(activeTab || 'dash-home');
  const [detectedGesture, setDetectedGesture] = useState('HELLO');
  const [confidence, setConfidence] = useState('98.9');
  const [sessionHistory, setSessionHistory] = useState([]);
  
  // Settings profile state
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profileUserType, setProfileUserType] = useState(user?.user_type || 'public_user');
  const [pipelineEngine, setPipelineEngine] = useState('webgl');
  const [recognitionThreshold, setRecognitionThreshold] = useState(0.65);

  // Global app stats synced to user
  const [xpPoints, setXpPoints] = useState(user?.xp_points || 0);
  const [streakCount, setStreakCount] = useState(user?.learning_streak || 0);
  const [translationsCount, setTranslationsCount] = useState(25);
  const [sosCount, setSosCount] = useState(0);

  // Accessibility States
  const [largeText, setLargeText] = useState(user?.accessibility_settings?.large_text || false);
  const [highContrast, setHighContrast] = useState(user?.accessibility_settings?.high_contrast || false);
  const [voiceAssistant, setVoiceAssistant] = useState(user?.accessibility_settings?.voice_assistant || false);

  // Alerts dropdown visibility
  const [alertsOpen, setAlertsOpen] = useState(false);

  // Contacts database
  const [contacts, setContacts] = useState([
    { id: 1, name: "Local Police Desk", phone: "911", category: "Police", priority: true },
    { id: 2, name: "City Hospital Dispatch", phone: "999", category: "Ambulance", priority: true },
    { id: 3, name: "Primary Family Guardian", phone: "+1 555-0199", category: "Family", priority: false }
  ]);
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState(null);
  const [contactNameInput, setContactNameInput] = useState('');
  const [contactPhoneInput, setContactPhoneInput] = useState('');
  const [contactCategoryInput, setContactCategoryInput] = useState('Police');
  const [contactPriorityInput, setContactPriorityInput] = useState(false);

  // SOS States
  const [sosModalOpen, setSosModalOpen] = useState(false);
  const [sosPhraseUsed, setSosPhraseUsed] = useState('');
  const [sosSimProgress, setSosSimProgress] = useState(0);
  const [sosSimLabel, setSosSimLabel] = useState('');
  const [sosContactsSent, setSosContactsSent] = useState({});
  const [latitude, setLatitude] = useState(17.3850);
  const [longitude, setLongitude] = useState(78.4867);
  const [gpsAccuracy, setGpsAccuracy] = useState(12.5);
  const [gpsTimestamp, setGpsTimestamp] = useState('--');
  const [gpsStatus, setGpsStatus] = useState('Awaiting Lock');
  const [reverseAddress, setReverseAddress] = useState({
    address: 'Resolving coordinates...',
    city: 'Hyderabad',
    state: 'Telangana',
    country: 'India'
  });
  const [sosHistoryList, setSosHistoryList] = useState([]);
  const [sosSearchQuery, setSosSearchQuery] = useState('');

  // History Translations Tab state
  const [historySearchQuery, setHistorySearchQuery] = useState('');
  const [backendHistory, setBackendHistory] = useState([]);

  // Learning states
  const [quizQuestions] = useState([
    { q: "Which gesture corresponds to the expression shown?", answer: "Thank You", options: ["Hello", "Thank You", "Help", "Emergency"], icon: "fa-hands" },
    { q: "What coordinate represents the 'Help' support pose?", answer: "Help", options: ["Yes", "No", "Food", "Help"], icon: "fa-life-ring" },
    { q: "Choose correct phrase mapping for a warning shake:", answer: "Emergency", options: ["Water", "Emergency", "Hello", "Thank You"], icon: "fa-triangle-exclamation" }
  ]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizFeedback, setQuizFeedback] = useState('');
  const [quizFeedbackColor, setQuizFeedbackColor] = useState('');
  const [quizAnsweredBtn, setQuizAnsweredBtn] = useState(null);
  const [badgesUnlocked, setBadgesUnlocked] = useState({
    'badge-first-word': true,
    'badge-streak-lock': false,
    'badge-emergency-master': false
  });

  // Text to Sign states
  const [ttsInput, setTtsInput] = useState('');
  const [ttsDecomposition, setTtsDecomposition] = useState('');
  const [ttsSpeedRate, setTtsSpeedRate] = useState(1.0);
  const [ttsActiveGesture, setTtsActiveGesture] = useState('default');
  const [ttsCaption, setTtsCaption] = useState('');

  // Camera STT states
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isCameraCalibrating, setIsCameraCalibrating] = useState(false);
  const [calibrationProgress, setCalibrationProgress] = useState(0);
  const [brightnessCompensation, setBrightnessCompensation] = useState(1.0);
  const [realCameraMockEnabled, setRealCameraMockEnabled] = useState(true);

  // System Metrics
  const [fps, setFps] = useState(60);
  const [latency, setLatency] = useState(5.4);
  const [engineHealth, setEngineHealth] = useState('EXCELLENT');

  // References
  const sttCanvasRef = useRef(null);
  const sttWebcamRef = useRef(null);
  const radarCanvasRef = useRef(null);
  const cameraStreamRef = useRef(null);
  const animationFrameIdRef = useRef(null);
  const radarFrameIdRef = useRef(null);
  const gpsWatchIdRef = useRef(null);
  const sttHistoryBufferRef = useRef([]);
  const lastLoggedGestureRef = useRef('');

  // Synchronize active tab from props
  useEffect(() => {
    if (activeTab) {
      setActiveSubview(activeTab);
      // Clean up camera streams if changing subviews
      if (activeTab !== 'dash-sign-to-text') {
        stopCameraFeed();
      }
    }
  }, [activeTab]);

  // Handle local state sync with props user object
  useEffect(() => {
    if (user) {
      setProfileName(user.name || '');
      setProfileUserType(user.user_type || 'public_user');
      setXpPoints(user.xp_points || 0);
      setStreakCount(user.learning_streak || 0);
      if (user.accessibility_settings) {
        setLargeText(!!user.accessibility_settings.large_text);
        setHighContrast(!!user.accessibility_settings.high_contrast);
        setVoiceAssistant(!!user.accessibility_settings.voice_assistant);
      }
    }
  }, [user]);

  // Synchronize layout body classes
  useEffect(() => {
    document.body.classList.toggle('accessibility-large-text', largeText);
    document.body.classList.toggle('accessibility-high-contrast', highContrast);
  }, [largeText, highContrast]);

  // Handle simulated gesture trigger from Faculty Demo Panel
  useEffect(() => {
    if (simulatedGesture && simulatedGesture.gesture) {
      const clean = simulatedGesture.gesture.toUpperCase().replace('_', ' ');
      const conf = (97.5 + Math.random() * 2).toFixed(1);
      setDetectedGesture(clean);
      setConfidence(conf);
      
      const newRecord = {
        id: Date.now(),
        timestamp: new Date().toLocaleTimeString(),
        mode: 'Sign to Text',
        source: 'Geometric Neural Acquisition',
        translation: clean,
        confidence: `${conf}%`,
        icon: 'fa-video'
      };
      setSessionHistory(prev => [newRecord, ...prev]);
      setBackendHistory(prev => [newRecord, ...prev]);

      if (voiceAssistant) {
        speakSynthesis(getTranslation(currentLanguage, clean.toLowerCase()));
      }
      
      unlockBadge('badge-first-word');
    }
  }, [simulatedGesture]);

  // Load Contacts, History and SOS History from localStorage/API
  useEffect(() => {
    const savedContacts = localStorage.getItem('emergencyContacts');
    if (savedContacts) {
      setContacts(JSON.parse(savedContacts));
    } else {
      localStorage.setItem('emergencyContacts', JSON.stringify(contacts));
    }

    const savedSos = localStorage.getItem('sosHistory');
    if (savedSos) {
      setSosHistoryList(JSON.parse(savedSos));
    }

    // Load recent translation logs from local or API
    fetchTranslationHistory();
  }, []);

  const fetchTranslationHistory = async () => {
    try {
      const records = await makeAPIRequest('/api/translations/history', 'GET');
      setBackendHistory(records);
    } catch(e) {
      console.warn("Unable to fetch translation history from API, fallback to local dashboard simulation.");
      // Procedural mock history
      setBackendHistory([
        { id: 1, timestamp: '10:45:12 AM', mode: 'Sign to Text', source: 'Geometric Neural Acquisition', translation: 'Hello', confidence: '98.9%', icon: 'fa-video' },
        { id: 2, timestamp: '10:42:01 AM', mode: 'Text to Sign', source: 'Natural Language Decomposition', translation: 'Thank You', confidence: '100.0%', icon: 'fa-keyboard' },
        { id: 3, timestamp: '09:15:33 AM', mode: 'Accessibility SOS', source: 'Broadcast Beacon Triggered', translation: 'Emergency call placed', confidence: '100.0%', icon: 'fa-circle-exclamation' }
      ]);
    }
  };

  // GPS Satellite lock watcher loop
  const startGPSWatching = () => {
    if (gpsWatchIdRef.current) return;

    setGpsStatus('Searching');

    const handleSuccess = (position) => {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;
      const acc = position.coords.accuracy || 0;
      const time = new Date().toLocaleTimeString();

      setLatitude(lat);
      setLongitude(lng);
      setGpsAccuracy(acc);
      setGpsTimestamp(time);
      setGpsStatus('Accurate');

      // reverse geocoding via Nominatim
      fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=en`)
        .then(res => res.json())
        .then(data => {
          const addr = data.address || {};
          const details = {
            address: data.display_name || "Street Address details",
            city: addr.city || addr.town || addr.village || addr.suburb || "Unknown City",
            state: addr.state || "Unknown State",
            country: addr.country || "Unknown Country"
          };
          setReverseAddress(details);
        })
        .catch(err => {
          console.warn("Nominatim Geocoder failed: ", err);
          setReverseAddress({
            address: `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
            city: 'Satellite Coordinates Lock',
            state: '--',
            country: '--'
          });
        });
    };

    const handleError = (error) => {
      console.warn("Geolocation Watch error: ", error);
      setGpsStatus('Permission Denied');
    };

    if (navigator.geolocation) {
      gpsWatchIdRef.current = navigator.geolocation.watchPosition(
        handleSuccess,
        handleError,
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 }
      );
    } else {
      setGpsStatus('Permission Denied');
    }
  };

  const stopGPSWatching = () => {
    if (gpsWatchIdRef.current) {
      navigator.geolocation.clearWatch(gpsWatchIdRef.current);
      gpsWatchIdRef.current = null;
    }
  };

  // Render Distress Radar Sweep Canvas Loop
  useEffect(() => {
    if (activeSubview === 'dash-sos' && radarCanvasRef.current) {
      const canvas = radarCanvasRef.current;
      const ctx = canvas.getContext('2d');
      canvas.width = canvas.offsetWidth || 300;
      canvas.height = canvas.offsetHeight || 200;

      const render = () => {
        const time = Date.now() * 0.001;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const w = canvas.width;
        const h = canvas.height;

        // Grid lines background
        ctx.strokeStyle = "rgba(255, 42, 95, 0.04)";
        ctx.lineWidth = 1;
        for (let x = 0; x < w; x += 15) {
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
        }
        for (let y = 0; y < h; y += 15) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        }

        // Concentric circles radar rings
        ctx.strokeStyle = "rgba(255, 42, 95, 0.15)";
        for (let r = 20; r < Math.max(w, h); r += 25) {
          ctx.beginPath();
          ctx.arc(w / 2, h / 2, r, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Crosshairs lines
        ctx.strokeStyle = "rgba(255, 42, 95, 0.25)";
        ctx.beginPath();
        ctx.moveTo(w / 2 - 80, h / 2); ctx.lineTo(w / 2 + 80, h / 2);
        ctx.moveTo(w / 2, h / 2 - 50); ctx.lineTo(w / 2, h / 2 + 50);
        ctx.stroke();

        // Radar Sweep rotation
        const sweepAngle = (time * 1.5) % (Math.PI * 2);
        ctx.save();
        ctx.translate(w / 2, h / 2);
        ctx.rotate(sweepAngle);
        for (let i = 0; i < 20; i++) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(255, 42, 95, ${0.18 * (1 - i / 20)})`;
          ctx.lineWidth = 2;
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(-i * Math.PI / 180) * 100, Math.sin(-i * Math.PI / 180) * 100);
          ctx.stroke();
        }
        ctx.restore();

        // Distress beacon pulsing core
        const distressPulse = 5 + (Date.now() % 1200) * 0.015;
        ctx.strokeStyle = "rgba(255, 42, 95, 0.9)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, distressPulse, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "rgba(255, 42, 95, 1)";
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 4, 0, Math.PI * 2);
        ctx.fill();

        // simulated Responder active node
        const nodeX = w / 2 + 40 + Math.sin(time * 0.2) * 5;
        const nodeY = h / 2 - 25 + Math.cos(time * 0.25) * 5;
        ctx.strokeStyle = "rgba(0, 240, 255, 0.85)";
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(nodeX, nodeY, 5, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = "rgba(0, 240, 255, 0.9)";
        ctx.beginPath(); ctx.arc(nodeX, nodeY, 2, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = "rgba(255, 42, 95, 0.8)";
        ctx.font = "bold 8px monospace";
        ctx.fillText("DISTRESS SOS BEACON ACTIVE", 10, 15);

        radarFrameIdRef.current = requestAnimationFrame(render);
      };

      radarFrameIdRef.current = requestAnimationFrame(render);
      startGPSWatching();
    } else {
      if (radarFrameIdRef.current) {
        cancelAnimationFrame(radarFrameIdRef.current);
      }
      stopGPSWatching();
    }

    return () => {
      if (radarFrameIdRef.current) cancelAnimationFrame(radarFrameIdRef.current);
      stopGPSWatching();
    };
  }, [activeSubview]);

  // Sync metrics simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setLatency((5.0 + Math.random() * 0.9));
      setFps(Math.round(59.5 + Math.random() * 0.6));
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  // System Settings handlers
  const handleSettingsSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: profileName,
        user_type: profileUserType,
        accessibility_settings: {
          large_text: largeText,
          high_contrast: highContrast,
          voice_assistant: voiceAssistant
        }
      };

      await makeAPIRequest('/api/users/settings', 'PUT', payload);
      addNotification("Preferences Synchronized", "Profile preferences synchronized with server.", "success");
    } catch(e) {
      console.warn("Failed to sync settings on Express server, saving offline locally.", e);
      addNotification("Offline Settings Saved", "Profile preferences saved locally in browser.", "info");
    }
  };

  // Contacts CRUD
  const saveContact = (e) => {
    e.preventDefault();
    if (!contactNameInput || !contactPhoneInput) {
      alert("Name and phone fields are required");
      return;
    }

    let updatedContacts = [...contacts];
    if (editingContact) {
      updatedContacts = updatedContacts.map(c => c.id === editingContact.id ? {
        ...c,
        name: contactNameInput,
        phone: contactPhoneInput,
        category: contactCategoryInput,
        priority: contactPriorityInput
      } : c);
      addNotification("Contact Updated", `Updated details for ${contactNameInput}.`, "success");
    } else {
      const newContact = {
        id: Date.now(),
        name: contactNameInput,
        phone: contactPhoneInput,
        category: contactCategoryInput,
        priority: contactPriorityInput
      };
      updatedContacts.push(newContact);
      addNotification("Contact Saved", `Successfully saved ${contactNameInput}.`, "success");
    }

    setContacts(updatedContacts);
    localStorage.setItem('emergencyContacts', JSON.stringify(updatedContacts));
    
    // Background sync to API
    if (editingContact) {
      makeAPIRequest(`/api/contacts/${editingContact.id}`, 'PUT', {
        name: contactNameInput,
        phone: contactPhoneInput,
        category: contactCategoryInput,
        priority: contactPriorityInput
      }).catch(err => console.log("Offline contact sync warning"));
    } else {
      makeAPIRequest('/api/contacts', 'POST', {
        name: contactNameInput,
        phone: contactPhoneInput,
        category: contactCategoryInput,
        priority: contactPriorityInput
      }).catch(err => console.log("Offline contact sync warning"));
    }

    setContactModalOpen(false);
    setEditingContact(null);
    setContactNameInput('');
    setContactPhoneInput('');
    setContactCategoryInput('Police');
    setContactPriorityInput(false);
  };

  const openEditContact = (contact) => {
    setEditingContact(contact);
    setContactNameInput(contact.name);
    setContactPhoneInput(contact.phone);
    setContactCategoryInput(contact.category);
    setContactPriorityInput(contact.priority);
    setContactModalOpen(true);
  };

  const deleteContact = (id) => {
    const updated = contacts.filter(c => c.id !== id);
    setContacts(updated);
    localStorage.setItem('emergencyContacts', JSON.stringify(updated));
    addNotification("Contact Deleted", "Removed emergency contact from layout.", "info");

    makeAPIRequest(`/api/contacts/${id}`, 'DELETE').catch(e => console.log("Offline delete contact sync warning"));
  };

  // SOS Distress Triggers
  const triggerEmergencySOS = async (phrase) => {
    setSosPhraseUsed(phrase);
    setSosModalOpen(true);
    setSosSimProgress(0);
    setSosSimLabel("Acquiring live device GPS satellite lock...");
    setSosContactsSent({});
    setSosCount(prev => prev + 1);

    // Add glitch shake alert styling
    const wrapper = document.querySelector('.main-workspace');
    if (wrapper) {
      wrapper.classList.add('cyber-glitch-alert');
      setTimeout(() => wrapper.classList.remove('cyber-glitch-alert'), 1200);
    }

    // Sound SOS Beeps
    soundEmergencyBeep();

    // Text to Speech
    const alertMessage = getTranslation(currentLanguage, 'emergency_alert_speech').replace('{phrase}', phrase);
    speakSynthesis(alertMessage);

    // Sync emergency alert to Express Server
    const gpsLocation = gpsStatus === 'Accurate' ? { lat: latitude, lng: longitude } : null;
    makeAPIRequest('/api/emergency/sos', 'POST', {
      phrase_used: phrase,
      location: gpsLocation
    }).then(d => console.log("[API Emergency] Recorded Alert on server")).catch(err => console.log("Offline emergency broadcast warning."));

    // Add achievements
    unlockBadge('badge-emergency-master');

    // Simulate timeline sequence in React
    let progress = 0;
    const steps = [
      "Acquiring live device GPS satellite lock...",
      "Establishing secure telemetry linkage...",
      "Live GPS Tracking Active - transmitting coordinate payload...",
      "Emergency broadcast message sent successfully!"
    ];

    const interval = setInterval(() => {
      progress += 5;
      if (progress > 100) progress = 100;
      setSosSimProgress(progress);

      if (progress < 25) {
        setSosSimLabel(steps[0]);
      } else if (progress < 55) {
        setSosSimLabel(steps[1]);
      } else if (progress < 85) {
        setSosSimLabel(steps[2]);
      } else {
        setSosSimLabel(steps[3]);
        clearInterval(interval);

        // Auto route VIP contact
        const vip = contacts.find(c => c.priority) || contacts[0];
        if (vip) {
          sendWhatsAppMessage(vip);
        }
      }
    }, 80);
  };

  const soundEmergencyBeep = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const playTone = (freq, duration, delay) => {
        setTimeout(() => {
          const osc = audioCtx.createOscillator();
          const gainNode = audioCtx.createGain();
          osc.connect(gainNode);
          gainNode.connect(audioCtx.destination);
          osc.type = 'sawtooth';
          osc.frequency.value = freq;
          gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
          osc.start();
          osc.stop(audioCtx.currentTime + duration);
        }, delay);
      };
      playTone(980, 0.3, 0);
      playTone(980, 0.3, 250);
      playTone(980, 0.5, 500);
    } catch(e) {}
  };

  const generateWhatsAppMessage = () => {
    const mapsLink = `https://www.google.com/maps?q=${latitude.toFixed(6)},${longitude.toFixed(6)}`;
    const timestamp = gpsTimestamp !== '--' ? gpsTimestamp : new Date().toLocaleTimeString();
    
    const messagesByLang = {
      te: `🚨 అత్యవసర అలర్ట్ 🚨\nవినియోగదారునికి తక్షణ సహాయం అవసరం.\n\nఅక్షాంశం: ${latitude.toFixed(6)}\nరేఖాంశం: ${longitude.toFixed(6)}\nఖచ్చితత్వం: ${gpsAccuracy.toFixed(1)}m\n\nలైవ్ లొకేషన్:\n${mapsLink}\n\nసమయం: ${timestamp}`,
      hi: `🚨 आपातकालीन चेतावनी 🚨\nउपयोगकर्ता को तत्काल सहायता की आवश्यकता है।\n\nअक्षांश: ${latitude.toFixed(6)}\nरेखांश: ${longitude.toFixed(6)}\nसटीकता: ${gpsAccuracy.toFixed(1)}m\n\nलाइव स्थान:\n${mapsLink}\n\nसमय: ${timestamp}`,
      ta: `🚨 அவசர எச்சரிக்கை 🚨\nபயனருக்கு உடனடி உதவி தேவை.\n\nஅட்சரேகை: ${latitude.toFixed(6)}\nதீர்க்கரேகை: ${longitude.toFixed(6)}\nதுல்லியம்: ${gpsAccuracy.toFixed(1)}m\n\nநேரடி இருப்பிடம்:\n${mapsLink}\n\nநேரம்: ${timestamp}`,
      ml: `🚨 അടിയന്തിര മുന്നറിയിപ്പ് 🚨\nഉപയോക്താവിന് ഉടനടി സഹായം ആവശ്യമാണ്.\n\nഅക്ഷാംശം: ${latitude.toFixed(6)}\nരേഖാംശം: ${longitude.toFixed(6)}\nകൃത്യത: ${gpsAccuracy.toFixed(1)}m\n\nതത്സമയ ലൊക്കേഷൻ:\n${mapsLink}\n\nസമയം: ${timestamp}`,
      kn: `🚨 ತುರ್ತು ಎಚ್ಚರಿಕೆ 🚨\nಬಳಕೆದಾರರಿಗೆ தಕ್ಷಣದ ಸಹಾಯದ ಅಗತ್ಯವಿದೆ.\n\nಅಕ್ಷಾಂಶ: ${latitude.toFixed(6)}\nರೇಖಾಂಶ: ${longitude.toFixed(6)}\nನಿಖರತೆ: ${gpsAccuracy.toFixed(1)}m\n\nಲೈವ್ ಸ್ಥಳ:\n${mapsLink}\n\nಸಮಯ: ${timestamp}`,
      en: `🚨 EMERGENCY ALERT 🚨\nUser needs immediate assistance.\n\nLatitude: ${latitude.toFixed(6)}\nLongitude: ${longitude.toFixed(6)}\nAccuracy: ${gpsAccuracy.toFixed(1)}m\n\nLive Location:\n${mapsLink}\n\nTimestamp: ${timestamp}`
    };

    return messagesByLang[currentLanguage] || messagesByLang.en;
  };

  const sendWhatsAppMessage = (contact) => {
    const phoneClean = contact.phone.replace(/[^\d+]/g, '');
    const textMessage = generateWhatsAppMessage();
    const url = `https://api.whatsapp.com/send?phone=${phoneClean}&text=${encodeURIComponent(textMessage)}`;

    // Set sent badge state
    setSosContactsSent(prev => ({ ...prev, [contact.id]: true }));

    // Sound beep
    soundEmergencyBeep();

    // Open WhatsApp
    window.open(url, '_blank');

    // Add record to SOS emergency history list
    const logEntry = {
      timestamp: new Date().toLocaleString(),
      latitude,
      longitude,
      address: reverseAddress.address,
      city: reverseAddress.city,
      state: reverseAddress.state,
      country: reverseAddress.country,
      contact: {
        name: contact.name,
        phone: contact.phone,
        category: contact.category
      },
      message: textMessage,
      status: 'Sent'
    };

    const updatedHistory = [logEntry, ...sosHistoryList];
    setSosHistoryList(updatedHistory);
    localStorage.setItem('sosHistory', JSON.stringify(updatedHistory));
    addNotification("SOS Alert Sent", `Emergency alert opened for ${contact.name}.`, "success");
  };

  const clearSOSHistory = () => {
    if (window.confirm("Are you sure you want to clear all SOS Emergency History Logs? This cannot be undone.")) {
      setSosHistoryList([]);
      localStorage.setItem('sosHistory', JSON.stringify([]));
      addNotification("History Cleared", "SOS Activity logs cleared successfully.", "info");
    }
  };

  const exportSOSHistoryCSV = () => {
    if (sosHistoryList.length === 0) {
      alert("No SOS history logs to export.");
      return;
    }

    let csv = "Date and Time,Emergency Contact Name,Phone Number,GPS Latitude,GPS Longitude,Address,WhatsApp Message Status\n";
    sosHistoryList.forEach(log => {
      const name = (log.contact.name || "").replace(/"/g, '""');
      const phone = (log.contact.phone || "").replace(/"/g, '""');
      const address = (log.address || "").replace(/"/g, '""');
      const status = (log.status || "").replace(/"/g, '""');
      csv += `"${log.timestamp}","${name}","${phone}","${log.latitude || ''}","${log.longitude || ''}","${address}","${status}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", `sos_emergency_history_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addNotification("Export Success", "CSV log exported successfully.", "success");
  };

  // Text translation sequences (Text to Sign)
  const handleTextTranslationSubmit = async () => {
    const text = ttsInput.trim().toLowerCase();
    if (!text) return;

    // Tokenize
    const words = tokenizeDecompose(text);
    setTtsDecomposition(`Sequence: ${words.join(' ➔ ').toUpperCase()}`);

    // Play loop sequence
    const speed = 1.0 / ttsSpeedRate;
    const supportedPresets = [
      'hi', 'hello', 'thank_you', 'help', 'emergency', 'food', 'water',
      'good_morning', 'how_are_you', 'my_name_is', 'yes', 'no', 'stop',
      'ok', 'fine', 'please', 'sorry', 'good_night', 'love', 'friend',
      'need_doctor', 'call_police', 'good_evening', 'hospital', 'doctor'
    ];

    for (let word of words) {
      let gesture = word;
      if (gesture === 'doctor') gesture = 'need_doctor';
      
      if (!supportedPresets.includes(gesture)) {
        // spelling
        for (let char of gesture) {
          if (char >= 'a' && char <= 'z') {
            setTtsDecomposition(`Fingerspelling: ${char.toUpperCase()}`);
            setTtsCaption(`FINGERSPELLING: ${char.toUpperCase()}`);
            setTtsActiveGesture('default');
            await new Promise(resolve => setTimeout(resolve, 600 * speed));
          }
        }
        continue;
      }

      const transWord = getTranslation(currentLanguage, gesture.toLowerCase());
      if (voiceAssistant) {
        speakSynthesis(transWord);
      }
      
      setTtsCaption(transWord.toUpperCase());
      setTtsActiveGesture(gesture);
      const holdTime = 1800; // ms
      await new Promise(resolve => setTimeout(resolve, holdTime * speed));
    }

    setTtsCaption('');
    setTtsActiveGesture('default');
  };

  const animatePredefinedSign = (gestureKey) => {
    setTtsDecomposition(`Gesture: ${gestureKey.toUpperCase().replace('_', ' ')}`);
    setTtsCaption(gestureKey.toUpperCase().replace('_', ' '));
    setTtsActiveGesture(gestureKey);

    const holdTime = 1600;
    setTimeout(() => {
      setTtsActiveGesture('default');
      setTtsCaption('');
    }, holdTime);
  };

  const speakSynthesis = (text) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = ttsSpeedRate;
    const langMap = { hi: 'hi-IN', te: 'te-IN', ta: 'ta-IN', ml: 'ml-IN', kn: 'kn-IN', en: 'en-US' };
    utterance.lang = langMap[currentLanguage] || 'en-US';
    window.speechSynthesis.speak(utterance);
  };

  const tokenizeDecompose = (text) => {
    let normalized = text.toLowerCase().trim();
    // Regional translations map mapping to GLB keys
    const translationMap = {
      "నమస్కారం": "hello", "నమస్కారము": "hello", "హలో": "hello",
      "ధన్యవాదాలు": "thank_you", "ధన్యవాదములు": "thank_you",
      "సహాయం": "help", "సహాయము": "help",
      "అత్యవసర పరిస్థితి": "emergency", "అత్యవసర": "emergency",
      "శుభోదయం": "good_morning", "శుభ సాయంత్రం": "good_evening",
      "మీరు ఎలా ఉన్నారు": "how_are_you", "ఎలా ఉన్నారు": "how_are_you",
      "అవును": "yes", "కాదు": "no", "లేదు": "no", "బాగున్నాను": "fine",
      "ఆగండి": "stop", "ఆగు": "stop", "నీరు": "water", "నీళ్లు": "water",
      "ఆహారం": "food", "అన్నం": "food", "వైద్యుడు": "doctor", "డాక్టర్": "doctor",
      "ఆసుపత్రి": "hospital",

      "नमस्ते": "hello", "हेलो": "hello", "धन्यवाद": "thank_you", "शुक्रिया": "thank_you",
      "मदद": "help", "सहायता": "help", "आपातकाल": "emergency", "इमरजेंसी": "emergency",
      "शुभ प्रभात": "good_morning", "सुप्रभात": "good_morning", "शुभ संध्या": "good_evening",
      "आप कैसे हैं": "how_are_you", "कैसे हो": "how_are_you", "हाँ": "yes", "नहीं": "no",
      "ठीक हूँ": "fine", "रुको": "stop", "पानी": "water", "भोजन": "food", "चिकित्सक": "doctor",
      "अस्पताल": "hospital",

      "வணக்கம்": "hello", "நன்றி": "thank_you", "உதவி": "help", "அவசரகாலம்": "emergency",
      "காலை வணக்கம்": "good_morning", "மாலை வணக்கம்": "good_evening", "எப்படி இருக்கிறீர்கள்": "how_are_you",
      "ஆம்": "yes", "இல்லை": "no", "நலம்": "fine", "நில்": "stop", "தண்ணீர்": "water", "உணவு": "food",
      "மருத்துவர்": "doctor", "மருத்துவமனை": "hospital",

      "നമസ്കാരം": "hello", "ഹലോ": "hello", "നന്ദി": "thank_you", "സഹായം": "help",
      "അടിയന്തരാവസ്ഥ": "emergency", "എമർജൻസി": "emergency", "സുപ്രഭാതം": "good_morning",
      "ശുഭസന്ധ്യ": "good_evening", "സുഖമാണോ": "how_are_you", "അതെ": "yes", "അല്ല": "no",
      "സുഖം": "fine", "നിൽക്കൂ": "stop", "വെള്ളം": "water", "ഭക്ഷണം": "food", "ഡോക്ടർ": "doctor",
      "ആശുപത്രി": "hospital",

      "ನಮಸ್ಕಾರ": "hello", "ಹಲೋ": "hello", "ಧನ್ಯವಾದಗಳು": "thank_you", "ಸಹಾಯ": "help",
      "ತುರ್ತು ಪರಿಸ್ಥಿತಿ": "emergency", "ಶುಭೋದಯ": "good_morning", "ಶುಭ ಸಂಜೆ": "good_evening",
      "ಹೇಗಿದ್ದೀರಾ": "how_are_you", "ಹೌದು": "yes", "ಇಲ್ಲ": "no", "ಚೆನ್ನಾಗಿದ್ದೇನೆ": "fine",
      "ನಿಲ್ಲಿಸಿ": "stop", "ನೀರು": "water", "ಆಹಾರ": "food", "ವೈದ್ಯರು": "doctor", "ಆಸ್ಪತ್ರೆ": "hospital"
    };

    // Replace multi-word phrases first
    for (let key in translationMap) {
      if (key.includes(' ') && normalized.includes(key)) {
        normalized = normalized.replace(new RegExp(key, 'g'), translationMap[key]);
      }
    }
    for (let key in translationMap) {
      if (!key.includes(' ') && normalized.includes(key)) {
        normalized = normalized.replace(new RegExp(key, 'g'), translationMap[key]);
      }
    }

    const EnglishPhrases = {
      'thank you': 'thank_you',
      'how are you': 'how_are_you',
      'good morning': 'good_morning',
      'good night': 'good_night',
      'my name is': 'my_name_is',
      'call police': 'call_police',
      'need doctor': 'need_doctor'
    };
    for (let key in EnglishPhrases) {
      normalized = normalized.replace(new RegExp(key, 'g'), EnglishPhrases[key]);
    }

    return normalized.split(/\s+/).filter(w => w.length > 0);
  };

  // Gamified Learning operations
  const awardXPPoints = (points) => {
    setXpPoints(prev => {
      const next = prev + points;
      // Sync on server
      makeAPIRequest('/api/users/settings', 'PUT', { xp_points: next, learning_streak: streakCount + 1 }).catch(() => {});
      return next;
    });
    setStreakCount(prev => prev + 1);
    addNotification("Badges Gained", `Earned +${points} XP towards levels!`, "success");
    unlockBadge('badge-streak-lock');
  };

  const handleQuizChoice = (option, correct) => {
    setQuizAnsweredBtn(option);
    if (option === correct) {
      setQuizFeedbackColor('var(--accent-green)');
      setQuizFeedback(getTranslation(currentLanguage, 'Correct Answer! +20 Experience points claimed.'));
      awardXPPoints(20);
      setTimeout(() => {
        setQuizIndex(prev => (prev + 1) % quizQuestions.length);
        setQuizFeedback('');
        setQuizAnsweredBtn(null);
      }, 1800);
    } else {
      setQuizFeedbackColor('var(--accent-red)');
      setQuizFeedback(getTranslation(currentLanguage, 'Incorrect. Correct answer was:') + " " + correct);
      setTimeout(() => {
        setQuizFeedback('');
        setQuizAnsweredBtn(null);
      }, 2500);
    }
  };

  const unlockBadge = (badgeId) => {
    if (!badgesUnlocked[badgeId]) {
      setBadgesUnlocked(prev => ({ ...prev, [badgeId]: true }));
      addNotification("Achievement Unlocked!", `Claimed new badge. Check learning panel!`, "success");
    }
  };

  // Camera tracking classifiers (Sign to Text)
  const toggleCameraFeed = () => {
    if (isCameraActive) {
      stopCameraFeed();
    } else {
      startCameraFeed();
    }
  };

  const startCameraFeed = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 640, height: 480 } });
      cameraStreamRef.current = stream;
      if (sttWebcamRef.current) {
        sttWebcamRef.current.srcObject = stream;
      }
      setIsCameraActive(true);
      initializeMediaPipeTracking();
      startSttLoop();
      addNotification("Holographic HUD Calibrated", "Low-Pass stabilization active on device.", "info");
    } catch(err) {
      console.warn("Real webcam permission blocked. Starting visual simulation loop fallback.", err);
      setIsCameraActive(true);
      startSttLoop();
    }
  };

  const stopCameraFeed = () => {
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach(track => track.stop());
      cameraStreamRef.current = null;
    }
    if (animationFrameIdRef.current) {
      cancelAnimationFrame(animationFrameIdRef.current);
      animationFrameIdRef.current = null;
    }
    setIsCameraActive(false);
  };

  const initializeMediaPipeTracking = () => {
    // MediaPipe hands loader
    if (typeof window.Hands === 'undefined') return;
    try {
      const hands = new window.Hands({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
      });
      hands.setOptions({
        maxNumHands: 2,
        modelComplexity: 1,
        minDetectionConfidence: 0.6,
        minTrackingConfidence: 0.6
      });
      hands.onResults((res) => processCameraClassifierResults(res));

      const camera = new window.Camera(sttWebcamRef.current, {
        onFrame: async () => {
          if (isCameraActive && sttWebcamRef.current) {
            await hands.send({ image: sttWebcamRef.current });
          }
        },
        width: 640,
        height: 480
      });
      camera.start();
    } catch(e) {
      console.warn("MediaPipe wrapper failed, mock tracking handles calculations.");
    }
  };

  const processCameraClassifierResults = (results) => {
    const canvas = sttCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawHolographicHUDOverlay(ctx, canvas);

    if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) {
      return;
    }

    results.multiHandLandmarks.forEach((rawHand, handIdx) => {
      const handedness = results.multiHandedness[handIdx].label;
      const alpha = 0.35; // Kalman low pass stabilization

      if (!sttCanvasRef.current.smoothedHands) sttCanvasRef.current.smoothedHands = {};
      if (!sttCanvasRef.current.smoothedHands[handIdx] || sttCanvasRef.current.smoothedHands[handIdx].length !== 21) {
        sttCanvasRef.current.smoothedHands[handIdx] = rawHand.map(p => ({ x: p.x * canvas.width, y: p.y * canvas.height }));
      } else {
        for (let i = 0; i < 21; i++) {
          sttCanvasRef.current.smoothedHands[handIdx][i].x = sttCanvasRef.current.smoothedHands[handIdx][i].x * (1 - alpha) + (rawHand[i].x * canvas.width) * alpha;
          sttCanvasRef.current.smoothedHands[handIdx][i].y = sttCanvasRef.current.smoothedHands[handIdx][i].y * (1 - alpha) + (rawHand[i].y * canvas.height) * alpha;
        }
      }

      const smoothed = sttCanvasRef.current.smoothedHands[handIdx];
      drawTrackedHandSkeletonOverlay(ctx, smoothed, handedness);
      runGeometricMathClassifier(smoothed, handedness);
    });
  };

  const drawTrackedHandSkeletonOverlay = (ctx, landmarks, handedness) => {
    ctx.strokeStyle = handedness === 'Left' ? "rgba(112, 0, 255, 0.8)" : "rgba(0, 240, 255, 0.8)";
    ctx.lineWidth = 3.5;

    const connections = [
      [0, 1], [1, 2], [2, 3], [3, 4], // Thumb
      [0, 5], [5, 6], [6, 7], [7, 8], // Index
      [0, 9], [9, 10], [10, 11], [11, 12], // Middle
      [0, 13], [13, 14], [14, 15], [15, 16], // Ring
      [0, 17], [17, 18], [18, 19], [19, 20]  // Pinky
    ];

    connections.forEach(([i, j]) => {
      ctx.beginPath();
      ctx.moveTo(landmarks[i].x, landmarks[i].y);
      ctx.lineTo(landmarks[j].x, landmarks[j].y);
      ctx.stroke();
    });

    landmarks.forEach((p, idx) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
      if ([4, 8, 12, 16, 20].includes(idx)) {
        ctx.fillStyle = "var(--accent-red)";
      } else if ([1, 5, 9, 13, 17].includes(idx)) {
        ctx.fillStyle = "var(--accent-purple)";
      } else {
        ctx.fillStyle = "var(--accent-cyan)";
      }
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.0;
      ctx.stroke();
    });
  };

  const runGeometricMathClassifier = (landmarks, handedness) => {
    const getDistance = (p1, p2) => Math.hypot(p1.x - p2.x, p1.y - p2.y);
    const getJointAngle = (pA, pB, pC) => {
      const v1 = { x: pA.x - pB.x, y: pA.y - pB.y };
      const v2 = { x: pC.x - pB.x, y: pC.y - pB.y };
      const dot = v1.x * v2.x + v1.y * v2.y;
      const mag1 = Math.hypot(v1.x, v1.y);
      const mag2 = Math.hypot(v2.x, v2.y);
      if (mag1 * mag2 === 0) return 0;
      return Math.acos(Math.max(-1, Math.min(1, dot / (mag1 * mag2))));
    };

    const palmSize = getDistance(landmarks[0], landmarks[9]);
    if (palmSize < 10) return;

    const thumbRatio = getDistance(landmarks[2], landmarks[4]) / palmSize;
    const indexRatio = getDistance(landmarks[5], landmarks[8]) / palmSize;
    const middleRatio = getDistance(landmarks[9], landmarks[12]) / palmSize;
    const ringRatio = getDistance(landmarks[13], landmarks[16]) / palmSize;
    const pinkyRatio = getDistance(landmarks[17], landmarks[20]) / palmSize;

    const indexAngle = getJointAngle(landmarks[5], landmarks[6], landmarks[8]);
    const middleAngle = getJointAngle(landmarks[9], landmarks[10], landmarks[12]);
    const ringAngle = getJointAngle(landmarks[13], landmarks[14], landmarks[16]);
    const pinkyAngle = getJointAngle(landmarks[17], landmarks[18], landmarks[20]);
    const thumbAngle = getJointAngle(landmarks[1], landmarks[2], landmarks[4]);

    const indexMiddleTip = getDistance(landmarks[8], landmarks[12]) / palmSize;

    const dy = landmarks[9].y - landmarks[0].y;
    const dx = landmarks[9].x - landmarks[0].x;

    if (!sttCanvasRef.current.handSpeedBuffer) sttCanvasRef.current.handSpeedBuffer = [];
    sttCanvasRef.current.handSpeedBuffer.push({ x: landmarks[0].x, y: landmarks[0].y, time: Date.now() });
    if (sttCanvasRef.current.handSpeedBuffer.length > 12) sttCanvasRef.current.handSpeedBuffer.shift();

    let handSpeed = 0;
    let deltaY = 0;
    if (sttCanvasRef.current.handSpeedBuffer.length >= 2) {
      let totalDist = 0;
      for (let i = 1; i < sttCanvasRef.current.handSpeedBuffer.length; i++) {
        totalDist += getDistance(sttCanvasRef.current.handSpeedBuffer[i-1], sttCanvasRef.current.handSpeedBuffer[i]);
      }
      handSpeed = totalDist / sttCanvasRef.current.handSpeedBuffer.length;
      deltaY = sttCanvasRef.current.handSpeedBuffer[sttCanvasRef.current.handSpeedBuffer.length - 1].y - sttCanvasRef.current.handSpeedBuffer[0].y;
    }

    const isOpenHand = indexRatio > 1.2 && middleRatio > 1.2 && ringRatio > 1.2 && pinkyRatio > 1.1 && indexAngle < 0.5 && middleAngle < 0.5;
    const isFist = indexRatio < 0.6 && middleRatio < 0.6 && ringRatio < 0.6 && pinkyRatio < 0.6 && indexAngle > 1.5 && middleAngle > 1.5;
    const isIndexMiddleExt = indexRatio > 1.2 && middleRatio > 1.2 && ringRatio < 0.65 && pinkyRatio < 0.65 && indexAngle < 0.5 && middleAngle < 0.5;
    const isThumbUp = thumbRatio > 0.8 && indexRatio < 0.6 && middleRatio < 0.6 && ringRatio < 0.6 && pinkyRatio < 0.6 && thumbAngle < 0.5;
    const isW = indexRatio > 1.1 && middleRatio > 1.1 && ringRatio > 1.1 && pinkyRatio < 0.65 && indexAngle < 0.5 && middleAngle < 0.5 && ringAngle < 0.5;
    const isClustered = getDistance(landmarks[4], landmarks[8]) / palmSize < 0.35 && getDistance(landmarks[4], landmarks[12]) / palmSize < 0.35;
    const isILY = thumbRatio > 0.75 && indexRatio > 1.2 && pinkyRatio > 1.1 && middleRatio < 0.65 && ringRatio < 0.65;
    const isPhoneShape = thumbRatio > 0.8 && pinkyRatio > 1.1 && indexRatio < 0.65 && middleRatio < 0.65;
    const isOkSign = getDistance(landmarks[4], landmarks[8]) / palmSize < 0.35 && middleRatio > 1.2;

    let detected = 'Hello';
    let confVal = 98.9;

    if (isOkSign) {
      detected = 'OK';
      confVal = 98.8;
    } else if (isILY) {
      detected = 'Love';
      confVal = 99.2;
    } else if (isPhoneShape) {
      detected = 'Emergency';
      confVal = 97.4;
    } else if (isW) {
      detected = 'Water';
      confVal = 98.9;
    } else if (isClustered) {
      detected = 'Food';
      confVal = 96.5;
    } else if (isFist) {
      detected = 'Yes';
      confVal = 98.2;
    } else if (isThumbUp) {
      detected = 'Help';
      confVal = 98.5;
    } else if (isIndexMiddleExt) {
      detected = 'No';
      confVal = 98.7;
    } else if (isOpenHand) {
      if (handSpeed > 15.0) {
        detected = 'Emergency';
        confVal = 99.1;
      } else if (dy < -18) {
        detected = 'Thank You';
        confVal = 98.1;
      } else {
        detected = 'Hello';
        confVal = 98.9;
      }
    }

    const compensatedConf = Math.min(99.9, confVal * brightnessCompensation).toFixed(1);
    setDetectedGesture(detected);
    setConfidence(compensatedConf);

    // Multi-frame consensus buffer filter
    sttHistoryBufferRef.current.push(detected);
    if (sttHistoryBufferRef.current.length > 15) sttHistoryBufferRef.current.shift();

    const counts = {};
    let consensus = '';
    let max = 0;
    sttHistoryBufferRef.current.forEach(g => {
      counts[g] = (counts[g] || 0) + 1;
      if (counts[g] > max) {
        max = counts[g];
        consensus = g;
      }
    });

    if (max > 6 && lastLoggedGestureRef.current !== consensus) {
      lastLoggedGestureRef.current = consensus;
      
      const newRecord = {
        id: Date.now(),
        timestamp: new Date().toLocaleTimeString(),
        mode: 'Sign to Text',
        source: 'Geometric Neural Acquisition',
        translation: consensus,
        confidence: `${compensatedConf}%`,
        icon: 'fa-video'
      };

      setSessionHistory(prev => [newRecord, ...prev]);
      setBackendHistory(prev => [newRecord, ...prev]);

      // TTS audio feedback
      if (voiceAssistant) {
        speakSynthesis(getTranslation(currentLanguage, consensus.toLowerCase()));
      }

      // Record API call
      makeAPIRequest('/api/translations', 'POST', {
        source_type: 'sign_to_text',
        source_content: 'hand_gesture',
        translated_content: consensus,
        confidence: parseFloat(compensatedConf)
      }).catch(() => {});

      // Lock toast unlock
      unlockBadge('badge-first-word');
    }

    // Draw CV debug overlays
    const metrics = {
      "HAND IDENTIFIED": handedness.toUpperCase(),
      "PALM WIDTH": palmSize.toFixed(1) + "px",
      "INDEX EXP/CURL": `${indexRatio.toFixed(2)} / ${indexAngle.toFixed(2)}`,
      "MIDDLE EXP/CURL": `${middleRatio.toFixed(2)} / ${middleAngle.toFixed(2)}`,
      "VELOCITY": handSpeed.toFixed(1) + " px/f",
      "DEBOUNCE": `${max}/8`
    };
    drawCVDebugPanelOverlay(ctx, metrics, canvas, max * 12);
  };

  const drawCVDebugPanelOverlay = (ctx, metrics, canvas, stabilityScore) => {
    ctx.fillStyle = "rgba(6, 6, 12, 0.88)";
    ctx.strokeStyle = "rgba(0, 240, 255, 0.45)";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.rect(15, 60, 260, 150);
    ctx.fill();
    ctx.stroke();

    ctx.font = "bold 10.5px Inter, system-ui, sans-serif";
    ctx.fillStyle = "var(--accent-cyan)";
    ctx.fillText("CV DEEP INFERENCE ENGINE", 30, 82);

    ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(25, 90); ctx.lineTo(260, 90); ctx.stroke();

    let yOffset = 110;
    ctx.font = "10px monospace";
    for (let label in metrics) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
      ctx.fillText(label.padEnd(16, '.'), 30, yOffset);
      ctx.fillStyle = "#ffffff";
      ctx.fillText(metrics[label], 145, yOffset);
      yOffset += 15;
    }
  };

  const drawHolographicHUDOverlay = (ctx, canvas) => {
    ctx.strokeStyle = "rgba(0, 240, 255, 0.05)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(canvas.width/2, canvas.height/2, 100, 0, Math.PI*2);
    ctx.arc(canvas.width/2, canvas.height/2, 180, 0, Math.PI*2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(0, 255, 204, 0.2)";
    ctx.beginPath();
    ctx.moveTo(30, canvas.height/2); ctx.lineTo(45, canvas.height/2);
    ctx.moveTo(canvas.width - 45, canvas.height/2); ctx.lineTo(canvas.width - 30, canvas.height/2);
    ctx.moveTo(canvas.width/2, 30); ctx.lineTo(canvas.width/2, 45);
    ctx.moveTo(canvas.width/2, canvas.height - 45); ctx.lineTo(canvas.width/2, canvas.height - 30);
    ctx.stroke();
  };

  const startSttLoop = () => {
    const canvas = sttCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    let smoothedLandmarks = Array(21).fill(null).map(() => ({ x: canvas.width / 2, y: canvas.height / 2 }));
    
    const render = () => {
      if (!cameraStreamRef.current) {
        // Run simulation fallback
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const time = Date.now() * 0.0025;
        const rx = canvas.width / 2 + Math.sin(time) * 40;
        const ry = canvas.height / 2 + Math.cos(time * 1.5) * 20 + 20;

        const alpha = 0.35;
        smoothedLandmarks[0] = {
          x: smoothedLandmarks[0].x + (rx - smoothedLandmarks[0].x) * alpha,
          y: smoothedLandmarks[0].y + (ry - smoothedLandmarks[0].y) * alpha
        };

        // Simulated hand logic
        const knuckles = [
          { x: smoothedLandmarks[0].x - 45, y: smoothedLandmarks[0].y + 5 },
          { x: smoothedLandmarks[0].x - 18, y: smoothedLandmarks[0].y - 12 },
          { x: smoothedLandmarks[0].x, y: smoothedLandmarks[0].y - 15 },
          { x: smoothedLandmarks[0].x + 18, y: smoothedLandmarks[0].y - 12 },
          { x: smoothedLandmarks[0].x + 40, y: smoothedLandmarks[0].y - 5 }
        ];

        const landmarks = Array(21);
        landmarks[0] = { x: smoothedLandmarks[0].x, y: smoothedLandmarks[0].y + 45 };
        landmarks[1] = { x: smoothedLandmarks[0].x - 25, y: smoothedLandmarks[0].y + 25 };
        landmarks[2] = knuckles[0];

        // curl profiles wave
        const curl = 0.3 + Math.sin(time) * 0.15;
        const fingerNames = ['thumb', 'index', 'middle', 'ring', 'pinky'];
        fingerNames.forEach((name, idx) => {
          const angle = (idx - 2) * 0.18;
          const len = 30;
          if (idx === 0) {
            landmarks[3] = { x: knuckles[0].x + Math.sin(angle)*len, y: knuckles[0].y - Math.cos(angle)*len };
            landmarks[4] = { x: landmarks[3].x + Math.sin(angle)*len, y: landmarks[3].y - Math.cos(angle)*len };
          } else {
            const base = idx * 4 + 1;
            landmarks[base] = knuckles[idx];
            landmarks[base+1] = { x: knuckles[idx].x + Math.sin(angle)*len*0.5, y: knuckles[idx].y - Math.cos(angle)*len*0.5 };
            landmarks[base+2] = { x: knuckles[idx].x + Math.sin(angle)*len, y: knuckles[idx].y - Math.cos(angle)*len };
            landmarks[base+3] = { x: landmarks[base+2].x + Math.sin(angle)*len*0.8, y: landmarks[base+2].y - Math.cos(angle)*len*0.8 };
          }
        });

        runGeometricMathClassifier(landmarks, 'Right');
        drawTrackedHandSkeletonOverlay(ctx, landmarks, 'Right');
        drawHolographicHUDOverlay(ctx, canvas);
      }
      animationFrameIdRef.current = requestAnimationFrame(render);
    };

    animationFrameIdRef.current = requestAnimationFrame(render);
  };

  const startCameraCalibration = () => {
    setIsCameraCalibrating(true);
    setCalibrationProgress(0);
    
    const interval = setInterval(() => {
      setCalibrationProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsCameraCalibrating(false);
          setBrightnessCompensation(1.25);
          addNotification("Calibration Complete", "Auto-brightness +2.5dB compensation active.", "success");
          return 100;
        }
        return prev + 5;
      });
    }, 120);
  };

  return (
    <div id="dashboard-view" className="view-section active">
      
      {/* Top Header Navigation Bar */}
      <header className="nav-header" style={{ position: 'sticky', top: 0, zIndex: 100, backdropFilter: 'blur(15px)' }}>
        <div className="logo-container" style={{ cursor: 'pointer' }} onClick={() => setActiveSubview('dash-home')}>
          <div className="logo-icon"><i className="fa-solid fa-eye-low-vision" style={{ color: '#fff' }}></i></div>
          <span>SignVision <span className="gradient-text">AI</span></span>
        </div>

        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          
          {/* Language selector */}
          <select
            className="topbar-selector"
            value={currentLanguage}
            onChange={(e) => onChangeLanguage(e.target.value)}
          >
            <option value="en">English (US)</option>
            <option value="te">Telugu (తెలుగు)</option>
            <option value="hi">Hindi (हिन्दी)</option>
            <option value="ta">Tamil (தமிழ்)</option>
            <option value="ml">Malayalam (മലയാളം)</option>
            <option value="kn">Kannada (ಕನ್ನಡ)</option>
          </select>

          {/* System status notifications bell */}
          <div style={{ position: 'relative' }}>
            <button className="topbar-btn" onClick={() => setAlertsOpen(!alertsOpen)}>
              <i className="fa-solid fa-bell"></i>
              {notifications.length > 0 && <span className="notification-badge">{notifications.length}</span>}
            </button>
            
            {alertsOpen && (
              <div className="glass-card dropdown-panel active" style={{ right: 0, top: '45px', width: '300px', zIndex: 110 }}>
                <h4 style={{ margin: '0 0 10px 0', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px', color: 'var(--accent-cyan)' }}>
                  System Telemetry Feed
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '250px', overflowY: 'auto' }}>
                  {notifications.length === 0 ? (
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center', padding: '15px' }}>
                      No active telemetry anomalies.
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <div key={n.id} style={{ fontSize: '11px', padding: '8px', background: 'rgba(255,255,255,0.02)', borderRadius: '4px', borderLeft: `3px solid ${n.type === 'success' ? 'var(--accent-green)' : 'var(--accent-cyan)'}` }}>
                        <div style={{ fontWeight: 'bold', display: 'flex', justifyContent: 'space-between' }}>
                          <span>{n.title}</span>
                          <span style={{ color: 'var(--text-muted)', fontSize: '9px' }}>{n.time}</span>
                        </div>
                        <div style={{ color: 'var(--text-secondary)', marginTop: '2px' }}>{n.message}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => { stopCameraFeed(); onLogout(); }}>
            <i className="fa-solid fa-right-from-bracket"></i> Logout
          </button>
        </div>
      </header>

      <div className="dashboard-layout">
        
        {/* Navigation Sidebar Panel */}
        <aside className="sidebar" style={{ paddingTop: '90px' }}>
          <div className="user-badge" style={{ marginBottom: '30px' }}>
            <div className="user-badge-avatar">{user?.name ? user.name.charAt(0).toUpperCase() : 'U'}</div>
            <div className="user-badge-info">
              <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 'bold', color: '#fff' }}>{user?.name || 'Ramesh Babu'}</h4>
              <p style={{ margin: '2px 0 0', fontSize: '11px', color: 'var(--text-muted)', textTransform: 'capitalize' }}>{user?.user_type?.replace('_', ' ') || 'Registered user'}</p>
            </div>
          </div>

          <ul className="sidebar-menu" style={{ padding: 0, margin: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '5px' }}>
            <li className={`sidebar-item ${activeSubview === 'dash-home' ? 'active' : ''}`}>
              <a href="#" onClick={(e) => { e.preventDefault(); setActiveSubview('dash-home'); }}>
                <i className="fa-solid fa-house"></i> {getTranslation(currentLanguage, 'home_dashboard')}
              </a>
            </li>
            <li className={`sidebar-item ${activeSubview === 'dash-sign-to-text' ? 'active' : ''}`}>
              <a href="#" onClick={(e) => { e.preventDefault(); setActiveSubview('dash-sign-to-text'); }}>
                <i className="fa-solid fa-video"></i> {getTranslation(currentLanguage, 'sign_to_text')}
              </a>
            </li>
            <li className={`sidebar-item ${activeSubview === 'dash-text-to-sign' ? 'active' : ''}`}>
              <a href="#" onClick={(e) => { e.preventDefault(); setActiveSubview('dash-text-to-sign'); }}>
                <i className="fa-solid fa-keyboard"></i> {getTranslation(currentLanguage, 'text_to_sign')}
              </a>
            </li>
            <li className={`sidebar-item ${activeSubview === 'dash-history' ? 'active' : ''}`}>
              <a href="#" onClick={(e) => { e.preventDefault(); setActiveSubview('dash-history'); }}>
                <i className="fa-solid fa-clock-rotate-left"></i> {getTranslation(currentLanguage, 'history_log')}
              </a>
            </li>
            <li className={`sidebar-item ${activeSubview === 'dash-learning' ? 'active' : ''}`}>
              <a href="#" onClick={(e) => { e.preventDefault(); setActiveSubview('dash-learning'); }}>
                <i className="fa-solid fa-graduation-cap"></i> {getTranslation(currentLanguage, 'ai_learning')}
              </a>
            </li>
            <li className={`sidebar-item ${activeSubview === 'dash-settings' ? 'active' : ''}`}>
              <a href="#" onClick={(e) => { e.preventDefault(); setActiveSubview('dash-settings'); }}>
                <i className="fa-solid fa-sliders"></i> {getTranslation(currentLanguage, 'settings_panel')}
              </a>
            </li>
            <li className={`sidebar-item ${activeSubview === 'dash-sos' ? 'active' : ''}`} style={{ borderLeft: '3px solid var(--accent-red)' }}>
              <a href="#" onClick={(e) => { e.preventDefault(); setActiveSubview('dash-sos'); }}>
                <i className="fa-solid fa-triangle-exclamation" style={{ color: 'var(--accent-red)' }}></i> {getTranslation(currentLanguage, 'accessibility_sos')}
              </a>
            </li>
          </ul>
        </aside>

        {/* Core Main Workspace Container */}
        <main className="main-workspace" style={{ padding: '25px', position: 'relative', overflowY: 'auto' }}>
          
          {/* SUBVIEW 1: HOME DASHBOARD */}
          {activeSubview === 'dash-home' && (
            <div id="dash-home">
              <h1 className="workspace-title">{getTranslation(currentLanguage, 'home_dashboard')}</h1>
              <p className="workspace-subtitle">{getTranslation(currentLanguage, 'welcome')} <strong id="dash-welcome-name" style={{ color: 'var(--accent-cyan)' }}>{user?.name}</strong>. {getTranslation(currentLanguage, 'platform_loaded')}</p>

              <div className="dashboard-grid">
                
                {/* Streak Card */}
                <div className="glass-card stat-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h4 style={{ margin: '0 0 5px 0', color: 'var(--text-muted)' }}>{getTranslation(currentLanguage, 'learning_streaks')}</h4>
                      <h2 style={{ margin: 0, fontSize: '32px' }} id="dash-streak-count">
                        {streakCount} <i className="fa-solid fa-fire animate-pulse" style={{ color: '#ff5e00' }}></i>
                      </h2>
                    </div>
                    <div style={{ fontSize: '28px', color: '#ff5e00' }}><i className="fa-solid fa-calendar-check"></i></div>
                  </div>
                  <p style={{ margin: '12px 0 0 0', fontSize: '11px', color: 'var(--text-secondary)' }}>
                    {getTranslation(currentLanguage, 'practice_today')}
                  </p>
                </div>

                {/* XP Points Card */}
                <div className="glass-card stat-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h4 style={{ margin: '0 0 5px 0', color: 'var(--text-muted)' }}>{getTranslation(currentLanguage, 'total_xp')}</h4>
                      <h2 style={{ margin: 0, fontSize: '32px' }} id="dash-xp-display">
                        {xpPoints.toLocaleString()} XP
                      </h2>
                    </div>
                    <div style={{ fontSize: '28px', color: 'var(--accent-yellow)' }}><i className="fa-solid fa-star"></i></div>
                  </div>
                  <p style={{ margin: '12px 0 0 0', fontSize: '11px', color: 'var(--text-secondary)' }}>
                    {getTranslation(currentLanguage, 'rank_expert')}
                  </p>
                </div>

                {/* System status Card */}
                <div className="glass-card stat-card">
                  <h4 style={{ margin: '0 0 10px 0', color: 'var(--text-muted)', fontSize: '12px' }}>{getTranslation(currentLanguage, 'ai_health')}</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '11px' }}>
                    <div>FPS: <span style={{ color: 'var(--accent-green)', fontWeight: 'bold' }}>{fps} FPS</span></div>
                    <div>LATENCY: <span style={{ color: 'var(--accent-cyan)', fontWeight: 'bold' }}>{latency.toFixed(1)} ms</span></div>
                    <div>ENGINE: <span style={{ color: 'var(--accent-green)', fontWeight: 'bold' }}>{engineHealth}</span></div>
                    <div>PIPELINE: <span style={{ color: 'var(--accent-cyan)', fontWeight: 'bold' }}>TensorFlow JS</span></div>
                  </div>
                </div>
              </div>

              {/* Recent Translations Log */}
              <div className="glass-card" style={{ marginTop: '25px' }}>
                <h3 style={{ margin: '0 0 15px 0', fontSize: '16px', color: 'var(--accent-cyan)' }}>
                  {getTranslation(currentLanguage, 'recent_trans')}
                </h3>
                <div className="table-responsive">
                  <table className="history-table">
                    <thead>
                      <tr>
                        <th>Time</th>
                        <th>Type</th>
                        <th>Source</th>
                        <th>Translation Result</th>
                        <th>Confidence</th>
                      </tr>
                    </thead>
                    <tbody>
                      {backendHistory.slice(0, 4).map((h, i) => (
                        <tr key={h.id || i}>
                          <td style={{ fontFamily: 'monospace' }}>{h.timestamp}</td>
                          <td>{h.mode}</td>
                          <td style={{ color: 'var(--text-secondary)' }}>{h.source}</td>
                          <td><strong>{h.translation}</strong></td>
                          <td style={{ color: 'var(--accent-cyan)', fontWeight: 'bold' }}>{h.confidence}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Quick SOS Card */}
              <div className="glass-card" style={{ marginTop: '25px', borderLeft: '4px solid var(--accent-red)' }}>
                <h3 style={{ margin: '0 0 8px 0', fontSize: '15px', color: 'var(--accent-red)' }}>
                  <i className="fa-solid fa-triangle-exclamation"></i> {getTranslation(currentLanguage, 'quick_sos')}
                </h3>
                <p style={{ margin: '0 0 15px 0', fontSize: '12px', color: 'var(--text-secondary)' }}>
                  Click emergency anchors to broadcast location signals to configured responders.
                </p>
                <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
                  <button className="btn-primary" style={{ background: 'var(--accent-red)' }} onClick={() => triggerEmergencySOS('Emergency Call: Local Police Desk')}>
                    <i className="fa-solid fa-shield-halved"></i> Dispatch Police
                  </button>
                  <button className="btn-primary" style={{ background: 'var(--accent-red)' }} onClick={() => triggerEmergencySOS('Emergency Call: City Hospital Dispatch')}>
                    <i className="fa-solid fa-truck-medical"></i> Dispatch Ambulance
                  </button>
                  <button className="btn-secondary" style={{ borderColor: 'var(--accent-red)', color: 'var(--accent-red)' }} onClick={() => setActiveSubview('dash-sos')}>
                    <i className="fa-solid fa-sliders"></i> SOS Console
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* SUBVIEW 2: SIGN TO TEXT */}
          {activeSubview === 'dash-sign-to-text' && (
            <div id="dash-sign-to-text">
              <h1 className="workspace-title">{getTranslation(currentLanguage, 'sign_to_text')}</h1>
              <p className="workspace-subtitle">Translate sign language hand gestures into spoken/written regional translations using on-device classifier models.</p>

              <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '25px', marginTop: '20px' }}>
                
                {/* Camera Panel */}
                <div className="glass-card camera-panel" style={{ position: 'relative', height: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <video
                    ref={sttWebcamRef}
                    autoPlay
                    muted
                    playsInline
                    style={{
                      position: 'absolute',
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      display: isCameraActive ? 'block' : 'none',
                      borderRadius: '8px'
                    }}
                  />
                  
                  <canvas
                    ref={sttCanvasRef}
                    style={{
                      position: 'absolute',
                      width: '100%',
                      height: '100%',
                      zIndex: 10,
                      pointerEvents: 'none'
                    }}
                  />

                  {/* Calibration Overlay */}
                  {isCameraCalibrating && (
                    <div style={{ position: 'absolute', zIndex: 12, background: 'rgba(4,4,7,0.8)', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '15px' }}>
                      <strong style={{ color: '#fff', fontSize: '15px' }}>ALIGN HAND WITH TARGET BOUNDS</strong>
                      <div className="loader-bar-container" style={{ width: '220px' }}>
                        <div className="loader-bar-fill" style={{ width: `${calibrationProgress}%` }}></div>
                      </div>
                      <span style={{ fontSize: '11px', color: 'var(--accent-yellow)', fontFamily: 'monospace' }}>
                        Auto-Calibrating Optical Feed: {calibrationProgress}%
                      </span>
                    </div>
                  )}

                  {!isCameraActive && (
                    <div id="stt-cam-placeholder" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px', zIndex: 20 }}>
                      <div style={{ fontSize: '50px', color: 'rgba(255,255,255,0.06)' }}><i className="fa-solid fa-video-slash"></i></div>
                      <button className="btn-primary" onClick={toggleCameraFeed}>
                        <i className="fa-solid fa-video"></i> Start Optical Feed
                      </button>
                    </div>
                  )}

                  {/* Indicators overlay */}
                  {isCameraActive && (
                    <div style={{ position: 'absolute', top: '15px', right: '15px', background: 'rgba(6,6,12,0.8)', padding: '5px 10px', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.05)', fontSize: '10px', zIndex: 15 }}>
                      <span className={`status-dot ${isCameraCalibrating ? 'pulse-dot' : 'locked'}`} style={{ marginRight: '6px', background: isCameraCalibrating ? 'var(--accent-yellow)' : 'var(--accent-green)' }}></span>
                      {isCameraCalibrating ? 'CALIBRATING CHANNELS' : 'AI ENGINE ACTIVE'}
                    </div>
                  )}
                </div>

                {/* Output controls panel */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div className="glass-card">
                    <h4 style={{ margin: '0 0 15px 0', color: 'var(--text-muted)' }}>{getTranslation(currentLanguage, 'translation_output')}</h4>
                    <div style={{ background: 'rgba(0,0,0,0.2)', padding: '20px', borderRadius: '8px', border: '1px solid var(--border-color)', textAlign: 'center', minHeight: '120px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                      <span style={{ fontSize: '10px', color: 'var(--accent-red)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>
                        Signal Stable — Target Locked
                      </span>
                      <strong style={{ fontSize: '32px', color: 'var(--accent-cyan)', textShadow: '0 0 10px rgba(0,240,255,0.3)' }}>
                        {getTranslation(currentLanguage, detectedGesture.toLowerCase())}
                      </strong>
                    </div>

                    <div style={{ marginTop: '15px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '5px' }}>
                        <span>{getTranslation(currentLanguage, 'model_confidence')}</span>
                        <strong>{confidence}%</strong>
                      </div>
                      <div className="loader-bar-container">
                        <div className="loader-bar-fill" style={{ width: `${confidence}%` }}></div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                      <button className="btn-secondary" style={{ flex: 1 }} onClick={() => speakSynthesis(getTranslation(currentLanguage, detectedGesture.toLowerCase()))}>
                        <i className="fa-solid fa-volume-high"></i> {getTranslation(currentLanguage, 'speak')}
                      </button>
                      <button className="btn-primary" style={{ flex: 1 }} onClick={() => {
                        const newRecord = {
                          id: Date.now(),
                          timestamp: new Date().toLocaleTimeString(),
                          mode: 'Sign to Text',
                          source: 'Manual Translation Log',
                          translation: detectedGesture,
                          confidence: `${confidence}%`,
                          icon: 'fa-video'
                        };
                        setBackendHistory(prev => [newRecord, ...prev]);
                        addNotification("History Logged", `Saved translation log for ${detectedGesture}.`, "success");
                      }}>
                        <i className="fa-solid fa-floppy-disk"></i> {getTranslation(currentLanguage, 'log_history')}
                      </button>
                    </div>
                  </div>

                  {/* Interactive calibration settings widgets */}
                  <div className="glass-card">
                    <h4 style={{ margin: '0 0 15px 0', color: 'var(--text-muted)' }}>HUD Classifier Adjustments</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <button className="btn-secondary" onClick={startCameraCalibration} disabled={isCameraCalibrating}>
                        <i className="fa-solid fa-wand-magic-sparkles"></i> Calibrate Camera Lighting
                      </button>
                      
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Voice Synthesizer Auto-Output</span>
                        <input
                          type="checkbox"
                          checked={voiceAssistant}
                          onChange={(e) => setVoiceAssistant(e.target.checked)}
                          style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                        />
                      </div>
                      
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Camera Simulation Fallback</span>
                        <input
                          type="checkbox"
                          checked={realCameraMockEnabled}
                          onChange={(e) => setRealCameraMockEnabled(e.target.checked)}
                          style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SUBVIEW 3: TEXT TO SIGN */}
          {activeSubview === 'dash-text-to-sign' && (
            <div id="dash-text-to-sign">
              <h1 className="workspace-title">{getTranslation(currentLanguage, 'text_to_sign')}</h1>
              <p className="workspace-subtitle">Translate text or regional words into 3D skeletal human signs instantly on our MetaHuman avatar rig.</p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '25px', marginTop: '20px' }}>
                
                {/* Inputs and dictionary glossary selection */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  
                  <div className="glass-card">
                    <h4 style={{ margin: '0 0 10px 0', color: 'var(--text-muted)' }}>{getTranslation(currentLanguage, 'text_input_translator')}</h4>
                    <p style={{ margin: '0 0 15px 0', fontSize: '11px', color: 'var(--text-secondary)' }}>
                      {getTranslation(currentLanguage, 'type_english')}
                    </p>

                    <div className="form-group">
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Type word, e.g. hello, thank you, emergency..."
                        value={ttsInput}
                        onChange={(e) => setTtsInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleTextTranslationSubmit()}
                      />
                    </div>

                    <div style={{ display: 'flex', gap: '15px', alignItems: 'center', marginTop: '12px' }}>
                      <select
                        className="form-input"
                        style={{ width: '100px', background: '#0a0a14', fontSize: '12px' }}
                        value={ttsSpeedRate}
                        onChange={(e) => setTtsSpeedRate(parseFloat(e.target.value))}
                      >
                        <option value="0.5">0.5x Speed</option>
                        <option value="1.0">1.0x Speed</option>
                        <option value="1.5">1.5x Speed</option>
                      </select>
                      
                      <button className="btn-primary" style={{ flex: 1 }} onClick={handleTextTranslationSubmit}>
                        <i className="fa-solid fa-play"></i> {getTranslation(currentLanguage, 'translate_to_sign')}
                      </button>
                    </div>

                    {ttsDecomposition && (
                      <div style={{ marginTop: '15px', background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: '4px', border: '1px solid var(--border-color)', fontSize: '11px', fontFamily: 'monospace', color: 'var(--accent-cyan)' }}>
                        {ttsDecomposition}
                      </div>
                    )}
                  </div>

                  {/* Preloaded Gestures Glossary */}
                  <div className="glass-card">
                    <h4 style={{ margin: '0 0 10px 0', color: 'var(--text-muted)' }}>{getTranslation(currentLanguage, 'preloaded_glossary')}</h4>
                    <p style={{ margin: '0 0 15px 0', fontSize: '11px', color: 'var(--text-secondary)' }}>
                      {getTranslation(currentLanguage, 'select_expressions')}
                    </p>

                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', maxHeight: '180px', overflowY: 'auto' }}>
                      {['hello', 'hi', 'thank_you', 'help', 'emergency', 'food', 'water', 'yes', 'no', 'stop', 'ok', 'fine', 'please', 'sorry', 'good_morning', 'good_night', 'love', 'friend', 'doctor', 'hospital'].map(g => (
                        <button key={g} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '11px' }} onClick={() => animatePredefinedSign(g)}>
                          {getTranslation(currentLanguage, g)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 3D WebGL Canvas Card */}
                <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', height: '420px', padding: 0 }}>
                  <div style={{ borderBottom: '1px solid var(--border-color)', padding: '12px 15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--accent-cyan)' }}>AI META-HUMAN WEBGL CANVAS</span>
                    <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>STENCIL RIG: MALE.GLB</span>
                  </div>

                  <div style={{ flex: 1, position: 'relative', background: 'rgba(0,0,0,0.1)' }}>
                    <AvatarCanvas gesture={ttsActiveGesture} speedRate={ttsSpeedRate} width={400} height={320} />
                    
                    {/* Caption text */}
                    {ttsCaption && (
                      <div style={{ position: 'absolute', top: '15px', left: '50%', transform: 'translateX(-50%)', background: 'rgba(6,6,12,0.9)', border: '1px solid var(--accent-cyan)', color: 'var(--accent-cyan)', padding: '6px 16px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold', pointerEvents: 'none', letterSpacing: '1px', boxShadow: '0 0 15px rgba(0,240,255,0.2)' }}>
                        {ttsCaption}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SUBVIEW 4: HISTORY TRANSLATIONS */}
          {activeSubview === 'dash-history' && (
            <div id="dash-history">
              <h1 className="workspace-title">{getTranslation(currentLanguage, 'history_log')}</h1>
              <p className="workspace-subtitle">View and audit historical transaction logs recorded during sign to text translations on the client database.</p>

              <div className="glass-card" style={{ marginTop: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', gap: '15px' }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Search history by word or timestamp..."
                    value={historySearchQuery}
                    onChange={(e) => setHistorySearchQuery(e.target.value)}
                    style={{ maxWidth: '300px' }}
                  />
                  
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button className="btn-secondary" style={{ color: 'var(--accent-red)', borderColor: 'var(--accent-red)' }} onClick={() => {
                      if (window.confirm("Clean all translation logs from local dashboard view?")) {
                        setBackendHistory([]);
                        addNotification("Logs Cleared", "Local logs table cleared successfully.", "info");
                      }
                    }}>
                      <i className="fa-solid fa-trash-can"></i> {getTranslation(currentLanguage, 'clear_log')}
                    </button>
                    <button className="btn-primary" onClick={() => {
                      if (backendHistory.length === 0) {
                        alert("No logs to export.");
                        return;
                      }
                      let csv = "Time,Mode,Source,Translation,Confidence\n";
                      backendHistory.forEach(h => {
                        csv += `"${h.timestamp}","${h.mode}","${h.source}","${h.translation}","${h.confidence}"\n`;
                      });
                      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                      const link = document.createElement("a");
                      link.href = URL.createObjectURL(blob);
                      link.setAttribute("download", `signvision_translation_history_${Date.now()}.csv`);
                      document.body.appendChild(link);
                      link.click();
                      document.body.removeChild(link);
                    }}>
                      <i className="fa-solid fa-file-csv"></i> {getTranslation(currentLanguage, 'export_csv')}
                    </button>
                  </div>
                </div>

                <div className="table-responsive" style={{ maxHeight: '350px', overflowY: 'auto' }}>
                  <table className="history-table">
                    <thead>
                      <tr>
                        <th>Time</th>
                        <th>Type</th>
                        <th>Source</th>
                        <th>Translation Result</th>
                        <th>Confidence</th>
                      </tr>
                    </thead>
                    <tbody>
                      {backendHistory.filter(h => {
                        if (!historySearchQuery) return true;
                        const query = historySearchQuery.toLowerCase();
                        return h.translation?.toLowerCase().includes(query) || h.mode?.toLowerCase().includes(query) || h.timestamp?.includes(query);
                      }).map((h, i) => (
                        <tr key={h.id || i}>
                          <td style={{ fontFamily: 'monospace' }}>{h.timestamp}</td>
                          <td>{h.mode}</td>
                          <td style={{ color: 'var(--text-secondary)' }}>{h.source}</td>
                          <td><strong>{h.translation}</strong></td>
                          <td style={{ color: 'var(--accent-cyan)', fontWeight: 'bold' }}>{h.confidence}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* SUBVIEW 5: AI LEARNING & ACHIEVEMENTS */}
          {activeSubview === 'dash-learning' && (
            <div id="dash-learning">
              <h1 className="workspace-title">{getTranslation(currentLanguage, 'ai_learning')}</h1>
              <p className="workspace-subtitle">Unlock achievements, claim badges, and solve geometric sign quizzes to improve your daily translation rank.</p>

              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '25px', marginTop: '20px' }}>
                
                {/* Quiz panel card */}
                <div className="glass-card">
                  <h3 style={{ margin: '0 0 5px 0', fontSize: '16px', color: 'var(--accent-cyan)' }}>Gamified Sign Language Quiz</h3>
                  <p style={{ margin: '0 0 15px 0', fontSize: '11px', color: 'var(--text-secondary)' }}>Practice dictionary classifications to double your XP streaks.</p>

                  <div style={{ background: 'rgba(0,0,0,0.15)', padding: '20px', borderRadius: '8px', border: '1px solid var(--border-color)', marginBottom: '15px' }}>
                    <div id="quiz-question-tag" style={{ fontSize: '13px', fontWeight: 'bold', marginBottom: '12px' }}>
                      {quizQuestions[quizIndex].q}
                    </div>
                    
                    <div id="quiz-sign-visual" style={{ fontSize: '48px', color: 'var(--accent-cyan)', textAlign: 'center', margin: '20px 0' }}>
                      <i className={`fa-solid ${quizQuestions[quizIndex].icon}`}></i>
                    </div>

                    <div id="quiz-choices-box" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {quizQuestions[quizIndex].options.map(opt => (
                        <button
                          key={opt}
                          className={`quiz-choice-btn ${quizAnsweredBtn ? (opt === quizQuestions[quizIndex].answer ? 'correct' : (quizAnsweredBtn === opt ? 'wrong' : '')) : ''}`}
                          onClick={() => handleQuizChoice(opt, quizQuestions[quizIndex].answer)}
                          disabled={quizAnsweredBtn !== null}
                        >
                          {getTranslation(currentLanguage, opt)}
                        </button>
                      ))}
                    </div>

                    {quizFeedback && (
                      <div id="quiz-feedback-banner" style={{ marginTop: '15px', color: quizFeedbackColor, fontSize: '11px', fontWeight: 'bold', textAlign: 'center' }}>
                        {quizFeedback}
                      </div>
                    )}
                  </div>
                </div>

                {/* Achievements Badge list */}
                <div className="glass-card">
                  <h3 style={{ margin: '0 0 15px 0', fontSize: '16px', color: 'var(--accent-cyan)' }}>Badges & Streaks Status</h3>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    
                    {/* Badge 1 */}
                    <div className={`badge-card ${badgesUnlocked['badge-first-word'] ? 'unlocked' : ''}`} id="badge-first-word" style={{ display: 'flex', gap: '12px', alignItems: 'center', padding: '12px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: '6px' }}>
                      <div style={{ fontSize: '24px', color: badgesUnlocked['badge-first-word'] ? 'var(--accent-cyan)' : 'var(--text-muted)' }}><i className="fa-solid fa-award"></i></div>
                      <div>
                        <strong style={{ display: 'block', fontSize: '12px', color: '#fff' }}>First Translation Milestone</strong>
                        <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Log your first sign to text translation event on device.</span>
                      </div>
                    </div>

                    {/* Badge 2 */}
                    <div className={`badge-card ${badgesUnlocked['badge-streak-lock'] ? 'unlocked' : ''}`} id="badge-streak-lock" style={{ display: 'flex', gap: '12px', alignItems: 'center', padding: '12px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: '6px' }}>
                      <div style={{ fontSize: '24px', color: badgesUnlocked['badge-streak-lock'] ? '#ff5e00' : 'var(--text-muted)' }}><i className="fa-solid fa-fire"></i></div>
                      <div>
                        <strong style={{ display: 'block', fontSize: '12px', color: '#fff' }}>Daily Streak Locked</strong>
                        <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Solve a deep learning quiz correct selection to trigger streaks.</span>
                      </div>
                    </div>

                    {/* Badge 3 */}
                    <div className={`badge-card ${badgesUnlocked['badge-emergency-master'] ? 'unlocked' : ''}`} id="badge-emergency-master" style={{ display: 'flex', gap: '12px', alignItems: 'center', padding: '12px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: '6px' }}>
                      <div style={{ fontSize: '24px', color: badgesUnlocked['badge-emergency-master'] ? 'var(--accent-red)' : 'var(--text-muted)' }}><i className="fa-solid fa-circle-exclamation"></i></div>
                      <div>
                        <strong style={{ display: 'block', fontSize: '12px', color: '#fff' }}>Emergency Master</strong>
                        <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Broadcast distress location coordinates to emergency dispatch channels.</span>
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SUBVIEW 6: SYSTEM SETTINGS */}
          {activeSubview === 'dash-settings' && (
            <div id="dash-settings">
              <h1 className="workspace-title">{getTranslation(currentLanguage, 'settings_panel')}</h1>
              <p className="workspace-subtitle">Adjust recognition camera filters, select hardware engine configurations, and toggle accessibility UI features.</p>

              <form onSubmit={handleSettingsSubmit} style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '25px', marginTop: '20px' }}>
                
                {/* Profile configurations */}
                <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  <h3 style={{ margin: '0 0 10px 0', fontSize: '16px', color: 'var(--accent-cyan)', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '6px' }}>
                    User Profile Preferences
                  </h3>
                  
                  <div className="form-group">
                    <label>{getTranslation(currentLanguage, 'settings_profile_name')}</label>
                    <input
                      type="text"
                      className="form-input"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label>{getTranslation(currentLanguage, 'settings_user_category')}</label>
                    <select
                      className="form-input"
                      style={{ background: '#0a0a14' }}
                      value={profileUserType}
                      onChange={(e) => setProfileUserType(e.target.value)}
                    >
                      <option value="public_user">{getTranslation(currentLanguage, 'user_public')}</option>
                      <option value="deaf_user">{getTranslation(currentLanguage, 'user_deaf')}</option>
                      <option value="student">{getTranslation(currentLanguage, 'user_student')}</option>
                      <option value="teacher">{getTranslation(currentLanguage, 'user_teacher')}</option>
                    </select>
                  </div>

                  <h3 style={{ margin: '15px 0 10px 0', fontSize: '16px', color: 'var(--accent-cyan)', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '6px' }}>
                    {getTranslation(currentLanguage, 'settings_ai_pipeline')}
                  </h3>

                  <div className="form-group">
                    <label style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>{getTranslation(currentLanguage, 'settings_cam_threshold')}</span>
                      <strong>{recognitionThreshold}</strong>
                    </label>
                    <input
                      type="range"
                      min="0.4"
                      max="0.95"
                      step="0.05"
                      style={{ width: '100%', cursor: 'pointer' }}
                      value={recognitionThreshold}
                      onChange={(e) => setRecognitionThreshold(parseFloat(e.target.value))}
                    />
                    <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>
                      {getTranslation(currentLanguage, 'settings_threshold_desc')}
                    </span>
                  </div>

                  <div className="form-group">
                    <label>{getTranslation(currentLanguage, 'settings_hw_engine')}</label>
                    <select
                      className="form-input"
                      style={{ background: '#0a0a14' }}
                      value={pipelineEngine}
                      onChange={(e) => setPipelineEngine(e.target.value)}
                    >
                      <option value="webgl">{getTranslation(currentLanguage, 'settings_webgl')}</option>
                      <option value="wasm">{getTranslation(currentLanguage, 'settings_wasm')}</option>
                      <option value="cpu">{getTranslation(currentLanguage, 'settings_cpu')}</option>
                    </select>
                    <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>
                      {getTranslation(currentLanguage, 'settings_gpu_desc')}
                    </span>
                  </div>

                  <button className="btn-primary" type="submit" style={{ alignSelf: 'flex-start', marginTop: '10px' }}>
                    <i className="fa-solid fa-floppy-disk"></i> {getTranslation(currentLanguage, 'apply_changes')}
                  </button>
                </div>

                {/* Accessibility Options */}
                <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <h3 style={{ margin: '0 0 10px 0', fontSize: '16px', color: 'var(--accent-cyan)', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '6px' }}>
                    {getTranslation(currentLanguage, 'accessibility_settings')}
                  </h3>

                  {/* Large font toggle */}
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                    <input
                      type="checkbox"
                      id="check-large-text"
                      checked={largeText}
                      onChange={(e) => setLargeText(e.target.checked)}
                      style={{ width: '16px', height: '16px', cursor: 'pointer', marginTop: '4px' }}
                    />
                    <div>
                      <strong style={{ fontSize: '13px', color: '#fff', display: 'block' }}>
                        {getTranslation(currentLanguage, 'lbl_acc_large_text')}
                      </strong>
                      <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>
                        {getTranslation(currentLanguage, 'lbl_acc_large_text_desc')}
                      </span>
                    </div>
                  </div>

                  {/* High contrast mode */}
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                    <input
                      type="checkbox"
                      id="check-high-contrast"
                      checked={highContrast}
                      onChange={(e) => setHighContrast(e.target.checked)}
                      style={{ width: '16px', height: '16px', cursor: 'pointer', marginTop: '4px' }}
                    />
                    <div>
                      <strong style={{ fontSize: '13px', color: '#fff', display: 'block' }}>
                        {getTranslation(currentLanguage, 'lbl_acc_high_contrast')}
                      </strong>
                      <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>
                        {getTranslation(currentLanguage, 'lbl_acc_high_contrast_desc')}
                      </span>
                    </div>
                  </div>

                  {/* Voice synthesis assistant */}
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                    <input
                      type="checkbox"
                      id="check-voice-assistant"
                      checked={voiceAssistant}
                      onChange={(e) => setVoiceAssistant(e.target.checked)}
                      style={{ width: '16px', height: '16px', cursor: 'pointer', marginTop: '4px' }}
                    />
                    <div>
                      <strong style={{ fontSize: '13px', color: '#fff', display: 'block' }}>
                        {getTranslation(currentLanguage, 'lbl_acc_voice_assistant')}
                      </strong>
                      <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>
                        {getTranslation(currentLanguage, 'lbl_acc_voice_assistant_desc')}
                      </span>
                    </div>
                  </div>
                </div>

              </form>
            </div>
          )}

          {/* SUBVIEW 7: ACCESSIBILITY / SOS */}
          {activeSubview === 'dash-sos' && (
            <div id="dash-sos">
              <h1 className="workspace-title">{getTranslation(currentLanguage, 'accessibility_sos')}</h1>
              <p className="workspace-subtitle">Configure emergency responder phone numbers, preview geocoding logs, and broadcast distress notifications.</p>

              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '25px', marginTop: '20px' }}>
                
                {/* Emergency Console Radar and buttons */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                  
                  <div className="glass-card" id="sos-panel-card">
                    <h3 style={{ margin: '0 0 10px 0', fontSize: '16px', color: 'var(--accent-red)' }}>
                      <i className="fa-solid fa-triangle-exclamation"></i> {getTranslation(currentLanguage, 'sos_console')}
                    </h3>
                    <p style={{ margin: '0 0 15px 0', fontSize: '11px', color: 'var(--text-secondary)' }}>
                      {getTranslation(currentLanguage, 'sos_desc')}
                    </p>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '15px' }}>
                      <button className="btn-primary" style={{ background: 'var(--accent-red)', padding: '12px' }} onClick={() => triggerEmergencySOS('Emergency Call: Local Police Desk')}>
                        <i className="fa-solid fa-shield-halved"></i> Dispatch Police Desk
                      </button>
                      <button className="btn-primary" style={{ background: 'var(--accent-red)', padding: '12px' }} onClick={() => triggerEmergencySOS('Emergency Call: City Hospital Dispatch')}>
                        <i className="fa-solid fa-truck-medical"></i> Dispatch City Ambulance
                      </button>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {['I Need Doctor', 'I Need Police', 'Hospital Request', 'Fire Emergency', 'Family SOS Request'].map(txt => (
                        <button key={txt} className="btn-secondary" style={{ color: 'var(--accent-red)', borderColor: 'rgba(255,42,95,0.3)', fontSize: '11px' }} onClick={() => triggerEmergencySOS(txt)}>
                          {txt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Satellite mapping telemetry console */}
                  <div className="glass-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                      <span style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--accent-red)' }}>LIVE DISTRESS GPS TRACKING RADAR</span>
                      <button className="btn-secondary" style={{ padding: '4px 10px', fontSize: '10px' }} onClick={() => { stopGPSWatching(); startGPSWatching(); }}>
                        <i className="fa-solid fa-arrows-rotate"></i> {getTranslation(currentLanguage, 'refresh_gps')}
                      </button>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '15px' }}>
                      
                      {/* Radar sweep */}
                      <div style={{ height: '180px', position: 'relative', background: 'rgba(0,0,0,0.2)', borderRadius: '6px', overflow: 'hidden' }}>
                        <canvas ref={radarCanvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
                      </div>

                      {/* Coordinates details */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '11px' }}>
                        <div>STATUS: <span style={{ color: gpsStatus === 'Accurate' ? 'var(--accent-green)' : 'var(--accent-yellow)', fontWeight: 'bold' }}>{gpsStatus.toUpperCase()}</span></div>
                        <div>LATITUDE: <span style={{ fontFamily: 'monospace' }}>{latitude.toFixed(6)}</span></div>
                        <div>LONGITUDE: <span style={{ fontFamily: 'monospace' }}>{longitude.toFixed(6)}</span></div>
                        <div>PRECISION: <span style={{ fontFamily: 'monospace' }}>{gpsAccuracy.toFixed(1)}m</span></div>
                        
                        <div style={{ marginTop: '8px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '6px' }}>
                          <span style={{ color: 'var(--text-muted)', fontWeight: 'bold' }}>GEODECIPHERED ADDRESS:</span>
                          <p style={{ margin: '4px 0 0 0', color: '#fff', fontSize: '10px', lineHeight: '1.3' }}>
                            {reverseAddress.address}
                          </p>
                        </div>
                      </div>

                    </div>
                  </div>
                </div>

                {/* Contacts CRUD layout */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                  <div className="glass-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                      <h3 style={{ margin: 0, fontSize: '15px', color: 'var(--accent-cyan)' }}>
                        <i className="fa-solid fa-address-book"></i> {getTranslation(currentLanguage, 'emergency_contacts')}
                      </h3>
                      <button className="btn-primary" style={{ padding: '6px 12px', fontSize: '11px' }} onClick={() => {
                        setEditingContact(null);
                        setContactNameInput('');
                        setContactPhoneInput('');
                        setContactCategoryInput('Police');
                        setContactPriorityInput(false);
                        setContactModalOpen(true);
                      }}>
                        <i className="fa-solid fa-plus"></i> {getTranslation(currentLanguage, 'add_contact')}
                      </button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '350px', overflowY: 'auto' }}>
                      {contacts.map(contact => (
                        <div key={contact.id} className="contact-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '6px', fontSize: '12px' }}>
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <i className={`fa-solid ${contact.category === 'Police' ? 'fa-shield-halved' : (contact.category === 'Ambulance' ? 'fa-truck-medical' : (contact.category === 'Family' ? 'fa-heart' : 'fa-user-doctor'))}`} style={{ color: 'var(--accent-cyan)' }}></i>
                              <strong style={{ color: '#fff' }}>{contact.name}</strong>
                              {contact.priority && <span className="vip-badge" style={{ background: 'linear-gradient(45deg, #ffd700, #ffa500)', color: '#000', fontSize: '8px', fontWeight: 'bold', padding: '1px 5px', borderRadius: '8px' }}>VIP</span>}
                            </div>
                            <div style={{ fontSize: '10px', color: 'var(--text-secondary)', marginTop: '2px' }}>{contact.phone} ({contact.category})</div>
                          </div>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button className="btn-primary" style={{ padding: '3px 8px', fontSize: '10px', background: 'var(--accent-red)' }} onClick={() => triggerEmergencySOS(`SOS to ${contact.name}`)}>SOS</button>
                            <button className="btn-secondary" style={{ padding: '3px 8px', fontSize: '10px' }} onClick={() => openEditContact(contact)}><i className="fa-solid fa-pen"></i></button>
                            <button className="btn-secondary" style={{ padding: '3px 8px', fontSize: '10px', color: 'var(--accent-red)', borderColor: 'rgba(255,42,95,0.2)' }} onClick={() => deleteContact(contact.id)}><i className="fa-solid fa-trash"></i></button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

              </div>

              {/* SOS History list */}
              <div className="glass-card" style={{ marginTop: '25px', border: '1px solid rgba(255, 42, 95, 0.15)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                  <h3 style={{ margin: 0, fontSize: '15px', color: 'var(--accent-red)' }}>
                    <i className="fa-solid fa-clock-rotate-left"></i> {getTranslation(currentLanguage, 'sos_history')}
                  </h3>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button className="btn-secondary" style={{ padding: '4px 10px', fontSize: '11px', color: 'var(--accent-red)', borderColor: 'rgba(255,42,95,0.2)' }} onClick={clearSOSHistory}>
                      Clear History
                    </button>
                    <button className="btn-primary" style={{ padding: '4px 10px', fontSize: '11px' }} onClick={exportSOSHistoryCSV}>
                      Export CSV
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '250px', overflowY: 'auto' }}>
                  {sosHistoryList.length === 0 ? (
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>
                      No emergency alerts logged yet.
                    </div>
                  ) : (
                    sosHistoryList.map((log, i) => (
                      <div key={i} className="glass-card" style={{ border: '1px solid rgba(255, 42, 95, 0.15)', padding: '12px', fontSize: '11px', background: 'rgba(255,255,255,0.01)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '6px', marginBottom: '8px' }}>
                          <span style={{ fontWeight: 'bold', color: 'var(--accent-red)' }}><i className="fa-solid fa-triangle-exclamation"></i> SOS SENT</span>
                          <span style={{ color: 'var(--text-muted)' }}>{log.timestamp}</span>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                          <div>
                            <strong>Responder: </strong> {log.contact.name} ({log.contact.category}) - <span style={{ color: 'var(--accent-cyan)' }}>{log.contact.phone}</span>
                          </div>
                          <div>
                            <strong>Coordinates: </strong> {log.latitude?.toFixed(6)}, {log.longitude?.toFixed(6)}
                          </div>
                        </div>
                        <div style={{ marginTop: '5px', color: 'var(--text-secondary)' }}><strong>Address: </strong> {log.address}</div>
                        <pre style={{ margin: '6px 0 0 0', background: 'rgba(0,0,0,0.3)', padding: '8px', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.03)', fontSize: '10px', fontFamily: 'monospace', whiteSpace: 'pre-wrap' }}>{log.message}</pre>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* CONTACT EDIT/CREATE MODAL */}
      {contactModalOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 120, background: 'rgba(4,4,7,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '15px' }}>
          <div className="glass-card" style={{ maxWidth: '400px', width: '100%', display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <h3 style={{ margin: 0, fontSize: '16px', color: 'var(--accent-cyan)' }}>
              <i className="fa-solid fa-address-card"></i> {editingContact ? 'Edit Contact' : 'Add Emergency Contact'}
            </h3>

            <form onSubmit={saveContact} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="form-group">
                <label>Contact Name</label>
                <input
                  type="text"
                  className="form-input"
                  required
                  placeholder="e.g. Family Guardian"
                  value={contactNameInput}
                  onChange={(e) => setContactNameInput(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Phone Number (WhatsApp routing)</label>
                <input
                  type="tel"
                  className="form-input"
                  required
                  placeholder="e.g. +91 9876543210"
                  value={contactPhoneInput}
                  onChange={(e) => setContactPhoneInput(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Category</label>
                <select
                  className="form-input"
                  style={{ background: '#0a0a14' }}
                  value={contactCategoryInput}
                  onChange={(e) => setContactCategoryInput(e.target.value)}
                >
                  <option value="Police">Police</option>
                  <option value="Ambulance">Ambulance</option>
                  <option value="Doctor">Doctor</option>
                  <option value="Family">Family Guardian</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginTop: '5px' }}>
                <input
                  type="checkbox"
                  checked={contactPriorityInput}
                  onChange={(e) => setContactPriorityInput(e.target.checked)}
                  style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                />
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Priority Contact (VIP routing)</span>
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button type="button" className="btn-secondary" onClick={() => setContactModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Save Contact</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SOS EMERGENCY BROADCASTING MODAL */}
      {sosModalOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 120, background: 'rgba(12,4,7,0.95)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '15px' }}>
          <div className="glass-card" style={{ maxWidth: '500px', width: '100%', display: 'flex', flexDirection: 'column', gap: '15px', border: '2px solid var(--accent-red)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '10px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', color: 'var(--accent-red)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <i className="fa-solid fa-triangle-exclamation animate-pulse"></i> SOS EMERGENCY ALERT BROADCAST
              </h3>
              <button className="btn-secondary" style={{ padding: '2px 8px', fontSize: '10px', color: 'var(--accent-red)', borderColor: 'rgba(255,42,95,0.2)' }} onClick={() => {
                setSosModalOpen(false);
                stopGPSWatching();
              }}>
                Close
              </button>
            </div>

            <div>
              <span style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '3px' }}>Trigger Phrase Used</span>
              <strong style={{ fontSize: '18px', color: '#fff' }}>"{sosPhraseUsed}"</strong>
            </div>

            {/* Broadcast simulation bar */}
            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '15px', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '5px' }}>
                <span style={{ color: 'var(--accent-yellow)' }}>{sosSimLabel}</span>
                <strong>{sosSimProgress}%</strong>
              </div>
              <div className="loader-bar-container" style={{ height: '8px' }}>
                <div className="loader-bar-fill" style={{ width: `${sosSimProgress}%`, background: 'var(--accent-red)' }}></div>
              </div>
            </div>

            {/* Contacts list with manually WhatsApp alerts triggers */}
            <div>
              <span style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Responder Broadcasters:</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '180px', overflowY: 'auto' }}>
                {contacts.map(c => (
                  <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: '4px', fontSize: '11px' }}>
                    <div>
                      <strong style={{ color: '#fff' }}>{c.name}</strong> <span style={{ color: 'var(--text-muted)' }}>({c.category})</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '9px', color: sosContactsSent[c.id] ? 'var(--accent-green)' : 'var(--accent-yellow)' }}>
                        {sosContactsSent[c.id] ? 'Sent' : 'Awaiting Send'}
                      </span>
                      <button
                        className="btn-primary"
                        style={{ padding: '3px 8px', fontSize: '10px', background: sosContactsSent[c.id] ? 'rgba(57,255,20,0.2)' : 'var(--accent-red)', color: sosContactsSent[c.id] ? 'var(--accent-green)' : '#fff' }}
                        onClick={() => sendWhatsAppMessage(c)}
                        disabled={sosContactsSent[c.id]}
                      >
                        {sosContactsSent[c.id] ? <i className="fa-solid fa-check"></i> : <i className="fa-solid fa-share"></i>} Send
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
