
   document.addEventListener('DOMContentLoaded', function() {
     // State management
     let currentUser = null;
     let itineraryData = null;
     let flightData = null;
     let accommodationData = null;
     let activityData = null;
     let currentSection = 'welcome';
     
     // UI Elements
     const authModal = document.getElementById('auth-modal');
     const loginTab = document.getElementById('login-tab');
     const registerTab = document.getElementById('register-tab');
     const loginForm = document.getElementById('login-form');
     const registerForm = document.getElementById('register-form');
     const loginBtn = document.getElementById('login-btn');
     const userMenu = document.getElementById('user-menu');
     const logoutBtn = document.getElementById('logout-btn');
     const notification = document.getElementById('notification');
     
     const welcomeSection = document.getElementById('welcome-section');
     const preferencesSection = document.getElementById('preferences-section');
     const loadingSection = document.getElementById('loading-section');
     const resultsSection = document.getElementById('results-section');
     const savedTripsSection = document.getElementById('saved-trips-section');
     const userStatsSection = document.getElementById('user-stats-section');
     
     const preferencesForm = document.getElementById('preferences-form');
     const getStartedBtn = document.getElementById('get-started-btn');
     const editPreferencesBtn = document.getElementById('edit-preferences-btn');
     const downloadPdfBtn = document.getElementById('download-pdf-btn');
     const saveItineraryBtn = document.getElementById('save-itinerary-btn');
     
     // Tab elements
     const itineraryTab = document.getElementById('itinerary-tab');
     const flightsTab = document.getElementById('flights-tab');
     const accommodationsTab = document.getElementById('accommodations-tab');
     const activitiesTab = document.getElementById('activities-tab');
     
     const itineraryContent = document.getElementById('itinerary-content');
     const flightsContent = document.getElementById('flights-content');
     const accommodationsContent = document.getElementById('accommodations-content');
     const activitiesContent = document.getElementById('activities-content');

     // ============================================================================
     // ENHANCED NAVIGATION FUNCTIONS
     // ============================================================================

     // Navigation functions
     window.navigateToHome = function() {
       showAllSections();
       welcomeSection.classList.remove('hidden');
       currentSection = 'welcome';
       updateBreadcrumb(['Home']);
       updateNavigation();
       window.scrollTo({ top: 0, behavior: 'smooth' });
     };

     window.navigateToPlanTrip = function() {
       if (!currentUser) {
         authModal.classList.remove('hidden');
         showNotification('Please log in to start planning your trip.', 'info');
         return;
       }
       
       showAllSections();
       preferencesSection.classList.remove('hidden');
       currentSection = 'preferences';
       updateBreadcrumb(['Home', 'Plan Trip']);
       updateNavigation();
       window.scrollTo({ top: 0, behavior: 'smooth' });
     };

     window.navigateToSavedTrips = function() {
       if (!currentUser) {
         authModal.classList.remove('hidden');
         showNotification('Please log in to view your saved trips.', 'info');
         return;
       }
       showAllSections();
       savedTripsSection.classList.remove('hidden');
       currentSection = 'saved-trips';
       updateBreadcrumb(['Home', 'Saved Trips']);
       updateNavigation();
       loadSavedTrips();
       window.scrollTo({ top: 0, behavior: 'smooth' });
     };

     window.showUserStats = function() {
       if (!currentUser) {
         authModal.classList.remove('hidden');
         showNotification('Please log in to view your statistics.', 'info');
         return;
       }
       showAllSections();
       userStatsSection.classList.remove('hidden');
       currentSection = 'user-stats';
       updateBreadcrumb(['Home', 'Travel Statistics']);
       updateNavigation();
       loadUserStats();
       window.scrollTo({ top: 0, behavior: 'smooth' });
     };

     window.navigateToResults = function() {
       showAllSections();
       resultsSection.classList.remove('hidden');
       currentSection = 'results';
       updateBreadcrumb(['Home', 'Plan Trip', 'Your Itinerary']);
       updateNavigation();
       window.scrollTo({ top: 0, behavior: 'smooth' });
     };

     // Helper functions
     window.closeDrawer = function() {
       document.getElementById('main-drawer').checked = false;
     };

     window.scrollToTop = function() {
       window.scrollTo({ top: 0, behavior: 'smooth' });
     };

     window.toggleTheme = function() {
       const themeToggle = document.getElementById('theme-toggle');
       themeToggle.checked = !themeToggle.checked;
       themeToggle.dispatchEvent(new Event('change'));
     };

     window.showHelp = function() {
       showNotification('Help & Support: Contact us at support@aitravelplanner.com', 'info');
     };

     // Update breadcrumb navigation
     function updateBreadcrumb(items) {
       const breadcrumbNav = document.getElementById('breadcrumb-nav');
       const breadcrumbList = document.getElementById('breadcrumb-list');
       
       if (items.length <= 1) {
         breadcrumbNav.classList.add('hidden');
         return;
       }
       
       breadcrumbNav.classList.remove('hidden');
       breadcrumbList.innerHTML = '';
       
       items.forEach((item, index) => {
         const li = document.createElement('li');
         if (index === items.length - 1) {
           li.innerHTML = `<span class="font-semibold text-primary">${item}</span>`;
         } else {
           li.innerHTML = `<a class="cursor-pointer hover:text-primary" onclick="navigateTo${item.replace(' ', '')}">${item}</a>`;
         }
         breadcrumbList.appendChild(li);
       });
     }

     // Update navigation state
     function updateNavigation() {
       // Update desktop navigation
       const navItems = document.querySelectorAll('.nav-button');
       navItems.forEach(item => item.classList.remove('nav-active'));
       
       // Update sidebar navigation
       const sidebarItems = document.querySelectorAll('.drawer-side .menu li a');
       sidebarItems.forEach(item => item.classList.remove('nav-active'));
       
       // Add active class based on current section
       if (currentSection === 'welcome') {
         // Home is active
       } else if (currentSection === 'preferences') {
         document.querySelector('.nav-button[onclick="navigateToPlanTrip()"]')?.classList.add('nav-active');
       } else if (currentSection === 'saved-trips') {
         document.querySelector('.nav-button[onclick="navigateToSavedTrips()"]')?.classList.add('nav-active');
       }
     }

     // ============================================================================
     // AUTHENTICATION FUNCTIONS
     // ============================================================================

     function showNotification(message, type = 'info') {
       const notificationText = document.getElementById('notification-text');
       notificationText.textContent = message;
       
       const notificationElement = document.getElementById('notification');
       notificationElement.className = `notification alert ${type === 'error' ? 'alert-error' : type === 'success' ? 'alert-success' : 'alert-info'}`;
       notificationElement.classList.remove('hidden');
       
       setTimeout(() => {
         notificationElement.classList.add('hidden');
       }, 5000);
     }

     function updateUIForUser(user) {
       currentUser = user;
       loginBtn.classList.add('hidden');
       userMenu.classList.remove('hidden');
       authModal.classList.add('hidden');
       
       // Show navigation items for logged-in users
       document.getElementById('nav-plan-trip').classList.remove('hidden');
       document.getElementById('nav-saved-trips').classList.remove('hidden');
       document.getElementById('sidebar-plan-trip').classList.remove('hidden');
       document.getElementById('sidebar-saved-trips').classList.remove('hidden');
       document.getElementById('sidebar-user-stats').classList.remove('hidden');
       
       // Show quick actions on home page
       document.getElementById('quick-actions').classList.remove('hidden');
       
       updateNavigation();
     }

     function updateUIForLogout() {
       currentUser = null;
       userMenu.classList.add('hidden');
       loginBtn.classList.remove('hidden');
       
       // Hide navigation items for guests
       document.getElementById('nav-plan-trip').classList.add('hidden');
       document.getElementById('nav-saved-trips').classList.add('hidden');
       document.getElementById('sidebar-plan-trip').classList.add('hidden');
       document.getElementById('sidebar-saved-trips').classList.add('hidden');
       document.getElementById('sidebar-user-stats').classList.add('hidden');
       
       // Hide quick actions
       document.getElementById('quick-actions').classList.add('hidden');
       
       navigateToHome();
     }

     // Check if user is logged in on page load
     async function checkAuthStatus() {
       try {
         const response = await fetch('/api/user', {
           credentials: 'include'
         });
         
         if (response.ok) {
           const data = await response.json();
           if (data.success && data.user) {
             updateUIForUser(data.user);
           }
         }
       } catch (error) {
         console.log('User not logged in');
       }
     }

     // Auth form handlers
     loginBtn.addEventListener('click', () => {
       authModal.classList.remove('hidden');
     });

     loginTab.addEventListener('click', () => {
       loginTab.classList.add('tab-active');
       registerTab.classList.remove('tab-active');
       loginForm.classList.remove('hidden');
       registerForm.classList.add('hidden');
     });

     registerTab.addEventListener('click', () => {
       registerTab.classList.add('tab-active');
       loginTab.classList.remove('tab-active');
       registerForm.classList.remove('hidden');
       loginForm.classList.add('hidden');
     });

     // Close modal when clicking outside
     authModal.addEventListener('click', (e) => {
       if (e.target === authModal) {
         authModal.classList.add('hidden');
       }
     });

     // Login form submission
     loginForm.addEventListener('submit', async (e) => {
       e.preventDefault();
       
       const email = document.getElementById('login-email').value;
       const password = document.getElementById('login-password').value;
       
       try {
         const response = await fetch('/api/login', {
           method: 'POST',
           headers: {
             'Content-Type': 'application/json'
           },
           credentials: 'include',
           body: JSON.stringify({ email, password })
         });
         
         const data = await response.json();
         
         if (response.ok && data.success) {
           updateUIForUser(data.user);
           showNotification('Welcome back! You are now logged in.', 'success');
           loginForm.reset();
         } else {
           showNotification(data.message || 'Login failed', 'error');
         }
       } catch (error) {
         showNotification('Login failed. Please try again.', 'error');
       }
     });

     // Register form submission
     registerForm.addEventListener('submit', async (e) => {
       e.preventDefault();
       
       const fullName = document.getElementById('register-fullname').value;
       const username = document.getElementById('register-username').value;
       const email = document.getElementById('register-email').value;
       const password = document.getElementById('register-password').value;
       
       try {
         const response = await fetch('/api/register', {
           method: 'POST',
           headers: {
             'Content-Type': 'application/json'
           },
           credentials: 'include',
           body: JSON.stringify({ fullName, username, email, password })
         });
         
         const data = await response.json();
         
         if (response.ok && data.success) {
           updateUIForUser(data.user);
           showNotification('Account created successfully! Welcome aboard!', 'success');
           registerForm.reset();
         } else {
           showNotification(data.message || 'Registration failed', 'error');
         }
       } catch (error) {
         showNotification('Registration failed. Please try again.', 'error');
       }
     });

     // Logout handler
     logoutBtn.addEventListener('click', async () => {
       try {
         await fetch('/api/logout', {
           method: 'POST',
           credentials: 'include'
         });
         
         updateUIForLogout();
         showNotification('You have been logged out successfully.', 'success');
       } catch (error) {
         showNotification('Logout failed. Please try again.', 'error');
       }
     });

     // ============================================================================
     // SECTION MANAGEMENT
     // ============================================================================

     function showAllSections() {
       welcomeSection.classList.add('hidden');
       preferencesSection.classList.add('hidden');
       loadingSection.classList.add('hidden');
       resultsSection.classList.add('hidden');
       savedTripsSection.classList.add('hidden');
       userStatsSection.classList.add('hidden');
     }

     // Navigation handlers
     getStartedBtn.addEventListener('click', () => {
       navigateToPlanTrip();
     });

     editPreferencesBtn.addEventListener('click', () => {
       navigateToPlanTrip();
     });

     // Theme toggle
     const themeToggle = document.getElementById('theme-toggle');
     themeToggle.addEventListener('change', function() {
       if (this.checked) {
         document.documentElement.setAttribute('data-theme', 'dark');
         localStorage.setItem('theme', 'dark');
       } else {
         document.documentElement.setAttribute('data-theme', 'light');
         localStorage.setItem('theme', 'light');
       }
     });

     // Load saved theme
     const savedTheme = localStorage.getItem('theme');
     if (savedTheme) {
       document.documentElement.setAttribute('data-theme', savedTheme);
       themeToggle.checked = savedTheme === 'dark';
     }

     // ============================================================================
     // TAB SWITCHING
     // ============================================================================

     function activateTab(tab, content) {
       [itineraryTab, flightsTab, accommodationsTab, activitiesTab].forEach(t => t.classList.remove('tab-active'));
       [itineraryContent, flightsContent, accommodationsContent, activitiesContent].forEach(c => c.classList.add('hidden'));
       
       tab.classList.add('tab-active');
       content.classList.remove('hidden');
     }

     itineraryTab.addEventListener('click', () => activateTab(itineraryTab, itineraryContent));
     
     flightsTab.addEventListener('click', () => {
       activateTab(flightsTab, flightsContent);
       if (!flightData) fetchFlightData();
     });
     
     accommodationsTab.addEventListener('click', () => {
       activateTab(accommodationsTab, accommodationsContent);
       if (!accommodationData) fetchAccommodationData();
     });
     
     activitiesTab.addEventListener('click', () => {
       activateTab(activitiesTab, activitiesContent);
       if (!activityData) fetchActivityData();
     });

     // ============================================================================
     // FORM SUBMISSION AND API CALLS
     // ============================================================================

     // Form submission
     preferencesForm.addEventListener('submit', async (e) => {
       e.preventDefault();
       
       if (!currentUser) {
         authModal.classList.remove('hidden');
         showNotification('Please log in to generate an itinerary.', 'info');
         return;
       }
       
       const interestCheckboxes = document.querySelectorAll('.interest-checkbox:checked');
       const interests = Array.from(interestCheckboxes).map(checkbox => checkbox.value);
       if (interests.length === 0) {
         showNotification('Please select at least one interest.', 'error');
         return;
       }
       
       const userPreferences = {
         destination: document.getElementById('destination').value,
         origin: document.getElementById('origin').value,
         startDate: document.getElementById('start-date').value,
         endDate: document.getElementById('end-date').value,
         budget: document.getElementById('budget').value,
         travelers: document.getElementById('travelers').value,
         accommodationType: document.getElementById('accommodation-type').value,
         transportationType: document.getElementById('transportation-type').value,
         interests: interests
       };
       
       showAllSections();
       loadingSection.classList.remove('hidden');
       currentSection = 'loading';
       updateBreadcrumb(['Home', 'Plan Trip', 'Generating...']);
       
       try {
         await generateItinerary(userPreferences);
       } catch (error) {
         navigateToPlanTrip();
         showNotification('Failed to generate itinerary. Please try again.', 'error');
       }
     });

     // Save itinerary
     saveItineraryBtn.addEventListener('click', async () => {
       if (!itineraryData) {
         showNotification('No itinerary to save.', 'error');
         return;
       }
       
       try {
         const response = await fetch('/api/save-itinerary', {
           method: 'POST',
           headers: {
             'Content-Type': 'application/json'
           },
           credentials: 'include',
           body: JSON.stringify({
             itinerary: itineraryData,
             title: `Trip to ${itineraryData.destination}`
           })
         });
         
         const data = await response.json();
         
         if (response.ok && data.success) {
           showNotification('Itinerary saved successfully!', 'success');
         } else {
           throw new Error(data.message || 'Failed to save itinerary');
         }
       } catch (error) {
         showNotification('Failed to save itinerary. Please try again.', 'error');
       }
     });

     // Download PDF
     downloadPdfBtn.addEventListener('click', async () => {
       if (!itineraryData) {
         showNotification('No itinerary to download.', 'error');
         return;
       }
       
       try {
         downloadPdfBtn.disabled = true;
         downloadPdfBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-1"></i>Generating PDF...';
         
         const response = await fetch('/api/generate-pdf', {
           method: 'POST',
           headers: {
             'Content-Type': 'application/json'
           },
           credentials: 'include',
           body: JSON.stringify({ itinerary: itineraryData })
         });
         
         if (response.ok) {
           const blob = await response.blob();
           const url = window.URL.createObjectURL(blob);
           const a = document.createElement('a');
           a.style.display = 'none';
           a.href = url;
           a.download = `Travel-Itinerary-${itineraryData.destination.replace(/[^a-zA-Z0-9]/g, '-')}.pdf`;
           document.body.appendChild(a);
           a.click();
           window.URL.revokeObjectURL(url);
           document.body.removeChild(a);
           
           showNotification('PDF downloaded successfully!', 'success');
         } else {
           throw new Error('Failed to generate PDF');
         }
       } catch (error) {
         showNotification('Failed to download PDF. Please try again.', 'error');
       } finally {
         downloadPdfBtn.disabled = false;
         downloadPdfBtn.innerHTML = '<i class="fas fa-download mr-1"></i>Download PDF';
       }
     });

     // ============================================================================
     // API FUNCTIONS
     // ============================================================================

     async function generateItinerary(preferences) {
       try {
         const response = await fetch('/api/generate-itinerary', {
           method: 'POST',
           headers: {
             'Content-Type': 'application/json'
           },
           credentials: 'include',
           body: JSON.stringify(preferences)
         });
         
         if (!response.ok) {
           throw new Error('Failed to generate itinerary');
         }
         
         const data = await response.json();
         
         if (data.success) {
           itineraryData = data;
           displayItinerary(data);
           
           navigateToResults();
           
           // Reset other data
           flightData = null;
           accommodationData = null;
           activityData = null;
           
           showNotification('Itinerary generated successfully!', 'success');
         } else {
           throw new Error(data.message || 'Failed to generate itinerary');
         }
         
       } catch (error) {
         console.error('Error:', error);
         throw error;
       }
     }
// Updated fetchFlightData function
async function fetchFlightData() {
  const container = document.getElementById('flights-container');
  container.innerHTML = '<div class="flex justify-center items-center py-8"><div class="loading-spinner"></div><p class="ml-4">Searching for the best flights...</p></div>';
  
  try {
    const origin = document.getElementById('origin').value;
    const destination = document.getElementById('destination').value;
    const departureDate = document.getElementById('start-date').value;
    const passengers = document.getElementById('travelers').value || 1;
    
    const response = await fetch('/api/flights', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      credentials: 'include',
      body: JSON.stringify({
        origin: origin,
        destination: destination,
        date: departureDate,
        passengers: parseInt(passengers)
      })
    });
    
    const data = await response.json();
    
    // Always try to display the data if we get a response
    if (data && (data.success || data.flights)) {
      flightData = data;
      displayFlightData(data);
    } else {
      // Handle error cases
      throw {
        message: data.message || 'Failed to fetch flight data',
        suggestions: data.suggestions || [
          'Try different city names (e.g., Mumbai, Delhi, Bangalore)',
          'Check spelling of origin and destination cities',
          'Verify that both cities have airports',
          'Try again in a few minutes'
        ]
      };
    }
    
  } catch (error) {
    console.error('Flight search error:', error);
    
    // Display user-friendly error message
    container.innerHTML = `
      <div class="alert alert-warning mb-4">
        <div class="flex items-start">
          <i class="fas fa-exclamation-triangle text-2xl mr-3 mt-1"></i>
          <div>
            <h4 class="font-bold mb-2">Flight Search Notice</h4>
            <p class="mb-3">${error.message || 'Unable to search flights at this time'}</p>
            ${error.suggestions ? `
              <div class="text-sm">
                <p class="font-semibold mb-1">Suggestions:</p>
                <ul class="list-disc list-inside space-y-1">
                  ${error.suggestions.map(suggestion => `<li>${suggestion}</li>`).join('')}
                </ul>
              </div>
            ` : ''}
          </div>
        </div>
      </div>
      <div class="text-center">
        <button class="btn btn-primary" onclick="fetchFlightData()">
          <i class="fas fa-refresh mr-2"></i>
          Try Again
        </button>
      </div>
    `;
  }
}

// Updated fetchAccommodationData function
async function fetchAccommodationData() {
  const container = document.getElementById('accommodations-container');
  container.innerHTML = '<div class="flex justify-center items-center py-8"><div class="loading-spinner"></div><p class="ml-4">Finding the best accommodations...</p></div>';
  
  try {
    const destination = document.getElementById('destination').value;
    const checkIn = document.getElementById('start-date').value;
    const checkOut = document.getElementById('end-date').value;
    const guests = document.getElementById('travelers').value || 1;
    
    const response = await fetch('/api/accommodations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      credentials: 'include',
      body: JSON.stringify({
        destination: destination,
        checkIn: checkIn,
        checkOut: checkOut,
        guests: parseInt(guests),
        rooms: 1
      })
    });
    
    const data = await response.json();
    
    // Always try to display the data if we get a response
    if (data && (data.success || data.hotels)) {
      accommodationData = data;
      displayAccommodationData(data);
    } else {
      // Handle error cases
      throw {
        message: data.message || 'Failed to fetch hotel data',
        suggestions: data.suggestions || [
          'Try major city names (e.g., Mumbai, Delhi, Goa)',
          'Check spelling of destination city',
          'Verify check-in and check-out dates',
          'Try again in a few minutes'
        ]
      };
    }
    
  } catch (error) {
    console.error('Hotel search error:', error);
    
    // Display user-friendly error message
    container.innerHTML = `
      <div class="alert alert-warning mb-4">
        <div class="flex items-start">
          <i class="fas fa-exclamation-triangle text-2xl mr-3 mt-1"></i>
          <div>
            <h4 class="font-bold mb-2">Hotel Search Notice</h4>
            <p class="mb-3">${error.message || 'Unable to search hotels at this time'}</p>
            ${error.suggestions ? `
              <div class="text-sm">
                <p class="font-semibold mb-1">Suggestions:</p>
                <ul class="list-disc list-inside space-y-1">
                  ${error.suggestions.map(suggestion => `<li>${suggestion}</li>`).join('')}
                </ul>
              </div>
            ` : ''}
          </div>
        </div>
      </div>
      <div class="text-center">
        <button class="btn btn-primary" onclick="fetchAccommodationData()">
          <i class="fas fa-refresh mr-2"></i>
          Try Again
        </button>
      </div>
    `;
  }
}

// Enhanced displayFlightData function with better error handling
function displayFlightData(data) {
  const container = document.getElementById('flights-container');
  container.innerHTML = '';
  
  console.log('Displaying flight data:', data); // Debug log
  
  // Show demo mode notice if applicable
  if (data.isDemo) {
    const demoNotice = document.createElement('div');
    demoNotice.classList.add('alert', 'alert-info', 'mb-6');
    demoNotice.innerHTML = `
      <div class="flex items-center">
        <i class="fas fa-info-circle text-2xl mr-3"></i>
        <div>
          <h4 class="font-bold">Demo Mode</h4>
          <p class="text-sm">${data.message || 'Showing sample flight data for demonstration purposes.'}</p>
        </div>
      </div>
    `;
    container.appendChild(demoNotice);
  }
  
  // Safely extract flights array
  let flights = [];
  if (data.flights && Array.isArray(data.flights)) {
    flights = data.flights;
  } else if (Array.isArray(data)) {
    flights = data;
  } else {
    console.error('Invalid flight data structure:', data);
  }
  
  if (flights.length === 0) {
    container.innerHTML += `
      <div class="alert alert-warning">
        <div class="flex items-center">
          <i class="fas fa-plane-slash text-2xl mr-3"></i>
          <div>
            <h4 class="font-bold">No Flights Found</h4>
            <p>No flights available for your search criteria.</p>
          </div>
        </div>
      </div>
    `;
    return;
  }
  
  flights.forEach((flight, index) => {
    const flightCard = document.createElement('div');
    flightCard.classList.add('card', 'bg-base-100', 'shadow-lg', 'card-hover', 'mb-4');
    
    const isDirectFlight = (flight.stops || 0) === 0;
    const priceClass = index === 0 ? 'text-green-600 font-bold' : 'text-primary';
    
    flightCard.innerHTML = `
      <div class="card-body p-6">
        <div class="flex justify-between items-start mb-4">
          <div class="flex items-center">
            <div class="w-12 h-12 bg-primary text-primary-content rounded-full flex items-center justify-center mr-4">
              <i class="fas fa-plane text-xl"></i>
            </div>
            <div>
              <h3 class="font-bold text-lg">${flight.airline || 'Airline'}</h3>
              <p class="text-sm text-gray-500">${flight.flightNumber || 'Flight Number'}</p>
              ${flight.aircraft && flight.aircraft !== 'N/A' ? `<p class="text-xs text-gray-400">${flight.aircraft}</p>` : ''}
            </div>
          </div>
          <div class="text-right">
            <div class="text-2xl font-bold ${priceClass}">${flight.price || 'Price N/A'}</div>
            <div class="text-sm text-gray-500">
              ${isDirectFlight ? 
                '<span class="badge badge-success badge-sm">Direct</span>' : 
                `<span class="badge badge-warning badge-sm">${flight.stops || 0} stop(s)</span>`
              }
            </div>
            ${index === 0 ? '<div class="text-xs text-green-600 font-semibold">Best Price</div>' : ''}
          </div>
        </div>
        
        <div class="grid grid-cols-3 gap-4 mb-4">
          <div class="text-center">
            <div class="text-lg font-bold">${flight.departureTime || 'Dep Time'}</div>
            <div class="text-sm text-gray-500">${flight.departureAirport || 'Origin'}</div>
            <div class="text-xs text-gray-400">${flight.departureDate || ''}</div>
          </div>
          <div class="text-center flex flex-col items-center justify-center">
            <i class="fas fa-arrow-right text-primary mb-1"></i>
            <div class="text-sm text-gray-500">${flight.duration || 'Duration'}</div>
            ${!isDirectFlight ? `<div class="text-xs text-orange-500">${flight.stops || 0} stop(s)</div>` : ''}
          </div>
          <div class="text-center">
            <div class="text-lg font-bold">${flight.arrivalTime || 'Arr Time'}</div>
            <div class="text-sm text-gray-500">${flight.arrivalAirport || 'Destination'}</div>
            <div class="text-xs text-gray-400">${flight.arrivalDate || ''}</div>
          </div>
        </div>
        
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-sm">
          <div class="flex items-center">
            <i class="fas fa-chair text-gray-400 mr-2"></i>
            <span>${flight.cabin || 'Economy'}</span>
          </div>
          <div class="flex items-center">
            <i class="fas fa-suitcase text-gray-400 mr-2"></i>
            <span>${flight.baggage || 0} bag(s)</span>
          </div>
          <div class="flex items-center">
            <i class="fas fa-${flight.refundable ? 'check-circle text-green-500' : 'times-circle text-red-500'} mr-2"></i>
            <span>${flight.refundable ? 'Refundable' : 'Non-refundable'}</span>
          </div>
          <div class="flex items-center">
            <i class="fas fa-building text-gray-400 mr-2"></i>
            <span class="text-xs">${flight.validatingAirline || flight.airlineCode || 'N/A'}</span>
          </div>
        </div>
        
        <div class="card-actions justify-end">
          <button class="btn btn-outline btn-sm" onclick="showFlightDetails('${flight.id || index}')">
            <i class="fas fa-info-circle mr-1"></i>
            Details
          </button>
          <button class="btn btn-primary btn-sm" onclick="selectFlight('${flight.id || index}')">
            <i class="fas fa-check mr-1"></i>
            Select Flight
          </button>
        </div>
      </div>
    `;
    
    container.appendChild(flightCard);
  });
  
  // Add booking disclaimer
  const disclaimer = document.createElement('div');
  disclaimer.classList.add('alert', 'alert-info', 'mt-4');
  disclaimer.innerHTML = `
    <div class="text-sm">
      <i class="fas fa-info-circle mr-2"></i>
      <strong>Note:</strong> Prices and availability are subject to change. Please verify details before booking.
      ${data.isDemo ? ' This is demo data for demonstration purposes.' : ''}
    </div>
  `;
  container.appendChild(disclaimer);
}

// Enhanced displayAccommodationData function with better error handling
function displayAccommodationData(data) {
  const container = document.getElementById('accommodations-container');
  container.innerHTML = '';
  
  console.log('Displaying accommodation data:', data); // Debug log
  
  // Show demo mode notice if applicable
  if (data.isDemo) {
    const demoNotice = document.createElement('div');
    demoNotice.classList.add('alert', 'alert-info', 'mb-6');
    demoNotice.innerHTML = `
      <div class="flex items-center">
        <i class="fas fa-info-circle text-2xl mr-3"></i>
        <div>
          <h4 class="font-bold">Demo Mode</h4>
          <p class="text-sm">${data.message || 'Showing sample hotel data for demonstration purposes.'}</p>
        </div>
      </div>
    `;
    container.appendChild(demoNotice);
  }
  
  // Safely extract hotels array
  let hotels = [];
  if (data.hotels && Array.isArray(data.hotels)) {
    hotels = data.hotels;
  } else if (Array.isArray(data)) {
    hotels = data;
  } else {
    console.error('Invalid hotel data structure:', data);
  }
  
  if (hotels.length === 0) {
    container.innerHTML += `
      <div class="alert alert-warning">
        <div class="flex items-center">
          <i class="fas fa-hotel text-2xl mr-3"></i>
          <div>
            <h4 class="font-bold">No Hotels Found</h4>
            <p>No accommodations available for your search criteria.</p>
          </div>
        </div>
      </div>
    `;
    return;
  }
  
  hotels.forEach((hotel, index) => {
    const hotelCard = document.createElement('div');
    hotelCard.classList.add('card', 'bg-base-100', 'shadow-lg', 'card-hover');
    
    const rating = parseFloat(hotel.rating) || 0;
    const isTopRated = rating >= 4.0;
    const priceClass = index === 0 ? 'text-green-600 font-bold' : 'text-primary';
    
    // Generate star rating
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    let starsHtml = '';
    
    for (let i = 0; i < fullStars; i++) {
      starsHtml += '<i class="fas fa-star text-yellow-400"></i>';
    }
    if (hasHalfStar) {
      starsHtml += '<i class="fas fa-star-half-alt text-yellow-400"></i>';
    }
    for (let i = fullStars + (hasHalfStar ? 1 : 0); i < 5; i++) {
      starsHtml += '<i class="far fa-star text-gray-300"></i>';
    }
    
    hotelCard.innerHTML = `
      <div class="card-body p-6">
        <div class="flex justify-between items-start mb-3">
          <h3 class="card-title text-xl flex-1 mr-4">${hotel.name || 'Hotel Name'}</h3>
          ${index === 0 ? '<div class="badge badge-success">Best Value</div>' : ''}
          ${isTopRated ? '<div class="badge badge-warning">Top Rated</div>' : ''}
        </div>
        
        <div class="flex items-center mb-2">
          <div class="flex items-center mr-4">
            ${starsHtml || '<span class="text-gray-400">No rating</span>'}
            <span class="ml-2 text-sm text-gray-500">${hotel.rating || 'N/A'}</span>
          </div>
          <span class="badge badge-outline badge-sm">${hotel.room?.typeEstimated || hotel.room?.type || 'Standard'}</span>
        </div>
        
        <p class="text-sm text-gray-600 mb-3 flex items-center">
          <i class="fas fa-map-marker-alt mr-2"></i>
          ${hotel.address || 'Address not available'}
        </p>
        
        <p class="text-sm mb-4">${hotel.room?.description || 'Comfortable accommodation with modern amenities'}</p>
        
        ${hotel.amenities && Array.isArray(hotel.amenities) && hotel.amenities.length > 0 ? `
          <div class="mb-4">
            <p class="font-semibold mb-2 text-sm">Amenities:</p>
            <div class="flex flex-wrap gap-1">
              ${hotel.amenities.slice(0, 6).map(amenity => `<span class="badge badge-sm badge-outline">${amenity}</span>`).join('')}
              ${hotel.amenities.length > 6 ? `<span class="badge badge-sm">+${hotel.amenities.length - 6} more</span>` : ''}
            </div>
          </div>
        ` : ''}
        
        <div class="grid grid-cols-2 gap-4 mb-4">
          <div class="text-center p-3 bg-base-200 rounded-lg">
            <div class="text-lg font-bold ${priceClass}">₹${hotel.price?.perNight || 'N/A'}</div>
            <div class="text-xs text-gray-500">per night</div>
          </div>
          <div class="text-center p-3 bg-base-200 rounded-lg">
            <div class="text-lg font-bold">₹${hotel.price?.total || 'N/A'}</div>
            <div class="text-xs text-gray-500">total cost</div>
          </div>
        </div>
        
        <div class="grid grid-cols-2 gap-4 text-sm mb-4">
          <div class="flex items-center">
            <i class="fas fa-calendar-check text-green-500 mr-2"></i>
            <span>Check-in: ${hotel.checkIn ? new Date(hotel.checkIn).toLocaleDateString() : 'N/A'}</span>
          </div>
          <div class="flex items-center">
            <i class="fas fa-calendar-times text-red-500 mr-2"></i>
            <span>Check-out: ${hotel.checkOut ? new Date(hotel.checkOut).toLocaleDateString() : 'N/A'}</span>
          </div>
        </div>
        
        ${hotel.policies ? `
          <div class="text-xs text-gray-500 mb-4">
            <i class="fas fa-info-circle mr-1"></i>
            ${hotel.policies.cancellation?.type || 'Standard'} cancellation • 
            ${hotel.policies.paymentType || 'Payment'} required
          </div>
        ` : ''}
        
        <div class="card-actions justify-end">
          <button class="btn btn-outline btn-sm" onclick="showHotelDetails('${hotel.id || index}')">
            <i class="fas fa-info-circle mr-1"></i>
            Details
          </button>
          <button class="btn btn-primary btn-sm" onclick="selectHotel('${hotel.id || index}')">
            <i class="fas fa-check mr-1"></i>
            Select Hotel
          </button>
        </div>
      </div>
    `;
    
    container.appendChild(hotelCard);
  });
  
  // Add booking disclaimer
  const disclaimer = document.createElement('div');
  disclaimer.classList.add('alert', 'alert-info', 'mt-6');
  disclaimer.innerHTML = `
    <div class="text-sm">
      <i class="fas fa-info-circle mr-2"></i>
      <strong>Note:</strong> Hotel prices and availability are subject to change. Please verify details and policies before booking.
      ${data.isDemo ? ' This is demo data for demonstration purposes.' : ''}
    </div>
  `;
  container.appendChild(disclaimer);
}

// Flight and hotel selection functions (add these if not already present)
window.showFlightDetails = function(flightId) {
  if (!flightData || !flightData.flights) return;
  
  const flight = flightData.flights.find(f => f.id === flightId) || flightData.flights[flightId];
  if (!flight) return;
  
  showNotification(`Flight Details: ${flight.airline} ${flight.flightNumber} - ${flight.price}`, 'info');
};

window.selectFlight = function(flightId) {
  if (!flightData || !flightData.flights) return;
  
  const flight = flightData.flights.find(f => f.id === flightId) || flightData.flights[flightId];
  if (!flight) return;
  
  showNotification(`Flight selected: ${flight.airline} ${flight.flightNumber}. Note: This is for information only.`, 'success');
};

window.showHotelDetails = function(hotelId) {
  if (!accommodationData || !accommodationData.hotels) return;
  
  const hotel = accommodationData.hotels.find(h => h.id === hotelId) || accommodationData.hotels[hotelId];
  if (!hotel) return;
  
  showNotification(`Hotel Details: ${hotel.name} - ₹${hotel.price?.total || 'N/A'} total`, 'info');
};

window.selectHotel = function(hotelId) {
  if (!accommodationData || !accommodationData.hotels) return;
  
  const hotel = accommodationData.hotels.find(h => h.id === hotelId) || accommodationData.hotels[hotelId];
  if (!hotel) return;
  
  showNotification(`Hotel selected: ${hotel.name}. Note: This is for information only.`, 'success');
};

// Updated fetchAccommodationData function in index.js
async function fetchAccommodationData() {
  const container = document.getElementById('accommodations-container');
  container.innerHTML = '<div class="flex justify-center items-center py-8"><div class="loading-spinner"></div><p class="ml-4">Finding the best accommodations...</p></div>';
  
  try {
    const destination = document.getElementById('destination').value;
    const checkIn = document.getElementById('start-date').value;
    const checkOut = document.getElementById('end-date').value;
    const guests = document.getElementById('travelers').value || 1;
    
    const response = await fetch('/api/accommodations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      credentials: 'include',
      body: JSON.stringify({
        destination: destination,
        checkIn: checkIn,
        checkOut: checkOut,
        guests: parseInt(guests),
        rooms: 1
      })
    });
    
    const data = await response.json();
    
    // Check if response is ok OR if it's a successful fallback
    if (response.ok && data.success) {
      accommodationData = data;
      displayAccommodationData(data);
    } else {
      // Handle API errors with suggestions
      throw {
        message: data.message || 'Failed to fetch hotel data',
        suggestions: data.suggestions || [
          'Try major city names (e.g., Mumbai, Delhi, Goa)',
          'Check spelling of destination city',
          'Verify check-in and check-out dates',
          'Try again in a few minutes'
        ]
      };
    }
    
  } catch (error) {
    console.error('Hotel search error:', error);
    
    // Display user-friendly error message
    container.innerHTML = `
      <div class="alert alert-warning mb-4">
        <div class="flex items-start">
          <i class="fas fa-exclamation-triangle text-2xl mr-3 mt-1"></i>
          <div>
            <h4 class="font-bold mb-2">Hotel Search Notice</h4>
            <p class="mb-3">${error.message || 'Unable to search hotels at this time'}</p>
            ${error.suggestions ? `
              <div class="text-sm">
                <p class="font-semibold mb-1">Suggestions:</p>
                <ul class="list-disc list-inside space-y-1">
                  ${error.suggestions.map(suggestion => `<li>${suggestion}</li>`).join('')}
                </ul>
              </div>
            ` : ''}
          </div>
        </div>
      </div>
      <div class="text-center">
        <button class="btn btn-primary" onclick="fetchAccommodationData()">
          <i class="fas fa-refresh mr-2"></i>
          Try Again
        </button>
      </div>
    `;
  }
}

     async function fetchAccommodationData() {
       const container = document.getElementById('accommodations-container');
       container.innerHTML = '<div class="flex justify-center items-center py-8"><div class="loading-spinner"></div></div>';
       
       try {
         const response = await fetch('/api/accommodations', {
           method: 'POST',
           headers: {
             'Content-Type': 'application/json'
           },
           credentials: 'include',
           body: JSON.stringify({
             destination: document.getElementById('destination').value,
             checkIn: document.getElementById('start-date').value,
             checkOut: document.getElementById('end-date').value,
             preferences: document.getElementById('accommodation-type').value
           })
         });
         
         if (!response.ok) {
           throw new Error('Failed to fetch accommodation data');
         }
         
         accommodationData = await response.json();
         displayAccommodationData(accommodationData);
       } catch (error) {
         container.innerHTML = '<div class="alert alert-error"><span>Failed to load accommodation data. Please try again later.</span></div>';
       }
     }

     async function fetchActivityData() {
       const container = document.getElementById('activities-container');
       container.innerHTML = '<div class="flex justify-center items-center py-8"><div class="loading-spinner"></div></div>';
       
       try {
         const interestCheckboxes = document.querySelectorAll('.interest-checkbox:checked');
         const interests = Array.from(interestCheckboxes).map(checkbox => checkbox.value);
         
         const response = await fetch('/api/activities', {
           method: 'POST',
           headers: {
             'Content-Type': 'application/json'
           },
           credentials: 'include',
           body: JSON.stringify({
             destination: document.getElementById('destination').value,
             interests: interests
           })
         });
         
         if (!response.ok) {
           throw new Error('Failed to fetch activity data');
         }
         
         activityData = await response.json();
         displayActivityData(activityData);
       } catch (error) {
         container.innerHTML = '<div class="alert alert-error"><span>Failed to load activity data. Please try again later.</span></div>';
       }
     }

     // Load saved trips with search and filter
     async function loadSavedTrips() {
       const container = document.getElementById('saved-trips-container');
       container.innerHTML = '<div class="flex justify-center items-center py-8"><div class="loading-spinner"></div></div>';
       
       try {
         const searchTerm = document.getElementById('trip-search')?.value || '';
         const filterStatus = document.getElementById('trip-filter')?.value || '';
         
         let url = '/api/saved-itineraries?';
         if (searchTerm) url += `search=${encodeURIComponent(searchTerm)}&`;
         if (filterStatus) url += `status=${filterStatus}&`;
         
         const response = await fetch(url, {
           method: 'GET',
           credentials: 'include',
           headers: {
             'Accept': 'application/json',
             'Content-Type': 'application/json'
           }
         });
         
         if (response.status === 401) {
           authModal.classList.remove('hidden');
           showNotification('Please log in to view your saved trips.', 'info');
           container.innerHTML = `
             <div class="col-span-full">
               <div class="alert alert-info">
                 <span>Please log in to view your saved trips.</span>
               </div>
             </div>
           `;
           return;
         }
         
         if (!response.ok) {
           throw new Error(`HTTP error! status: ${response.status}`);
         }
         
         const data = await response.json();
         
         if (data.success) {
           displaySavedTrips(data);
         } else {
           throw new Error(data.message || 'Failed to load saved trips');
         }
         
       } catch (error) {
         console.error('Error loading saved trips:', error);
         container.innerHTML = `
           <div class="col-span-full">
             <div class="alert alert-error">
               <span>Failed to load saved trips: ${error.message}</span>
               <button class="btn btn-sm btn-outline ml-4" onclick="loadSavedTrips()">
                 <i class="fas fa-refresh mr-1"></i>
                 Try Again
               </button>
             </div>
           </div>
         `;
         showNotification('Failed to load saved trips. Please try again.', 'error');
       }
     }

     // Load user statistics
     async function loadUserStats() {
       const container = document.getElementById('user-stats-container');
       container.innerHTML = '<div class="flex justify-center items-center py-8"><div class="loading-spinner"></div></div>';
       
       try {
         const response = await fetch('/api/user/stats', {
           credentials: 'include'
         });
         
         if (!response.ok) {
           throw new Error('Failed to load user statistics');
         }
         
         const data = await response.json();
         
         if (data.success) {
           displayUserStats(data.stats);
         } else {
           throw new Error('Failed to load statistics');
         }
         
       } catch (error) {
         container.innerHTML = `
           <div class="alert alert-error">
             <span>Failed to load statistics: ${error.message}</span>
           </div>
         `;
       }
     }

     // ============================================================================
     // DISPLAY FUNCTIONS
     // ============================================================================

     function displayItinerary(data) {
       // Update overview
       document.getElementById('destination-value').textContent = data.destination;
       document.getElementById('duration-value').textContent = data.duration;
       document.getElementById('budget-value').textContent = data.totalEstimatedCost;
       
       if (data.itinerary && data.itinerary.length > 0) {
         const startDate = new Date(data.itinerary[0].date);
         const endDate = new Date(data.itinerary[data.itinerary.length - 1].date);
         document.getElementById('dates-value').textContent = `${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}`;
       }
       
       // Generate day buttons
       const dayButtonsContainer = document.getElementById('day-buttons');
       dayButtonsContainer.innerHTML = '';
       
       if (data.itinerary) {
         data.itinerary.forEach((day, index) => {
           const button = document.createElement('button');
           button.classList.add('btn', 'btn-outline', 'btn-sm', 'card-hover');
           button.textContent = `Day ${day.day}`;
           button.addEventListener('click', () => {
             document.querySelectorAll('.day-content').forEach(content => content.classList.add('hidden'));
             document.getElementById(`day-${day.day}`).classList.remove('hidden');
             document.querySelectorAll('#day-buttons .btn').forEach(btn => btn.classList.remove('btn-active'));
             button.classList.add('btn-active');
           });
           
           if (index === 0) button.classList.add('btn-active');
           dayButtonsContainer.appendChild(button);
         });
       }
       
       // Generate itinerary days
       const itineraryDaysContainer = document.getElementById('itinerary-days');
       itineraryDaysContainer.innerHTML = '';
       
       if (data.itinerary) {
         data.itinerary.forEach((day, index) => {
           const dayElement = document.createElement('div');
           dayElement.id = `day-${day.day}`;
           dayElement.classList.add('day-content');
           if (index !== 0) dayElement.classList.add('hidden');
           
           // Day header
           const dayHeader = document.createElement('div');
           dayHeader.classList.add('card', 'bg-gradient-to-r', 'from-primary', 'to-secondary', 'text-primary-content', 'shadow-xl', 'mb-6', 'card-hover');
           dayHeader.innerHTML = `
             <div class="card-body">
               <h3 class="card-title text-2xl">
                 <i class="fas fa-calendar-day mr-2"></i>
                 Day ${day.day}: ${new Date(day.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
               </h3>
             </div>
           `;
           dayElement.appendChild(dayHeader);
           
           // Activities timeline
           const timelineDiv = document.createElement('div');
           timelineDiv.classList.add('itinerary-day');
           
           // Group activities by time
           if (day.activities) {
             const timeGroups = {
               morning: day.activities.filter(a => a.time.toLowerCase().includes('morning')),
               afternoon: day.activities.filter(a => a.time.toLowerCase().includes('afternoon')),
               evening: day.activities.filter(a => a.time.toLowerCase().includes('evening'))
             };
             
             // Morning
             if (timeGroups.morning.length > 0) {
               const morningSection = createTimeSection('Morning', timeGroups.morning, 'fas fa-sun text-yellow-500');
               timelineDiv.appendChild(morningSection);
             }
             
             // Breakfast
             const breakfast = day.meals?.find(meal => meal.type.toLowerCase().includes('breakfast'));
             if (breakfast) {
               timelineDiv.appendChild(createMealCard(breakfast, 'fas fa-coffee'));
             }
             
             // Afternoon
             if (timeGroups.afternoon.length > 0) {
               const afternoonSection = createTimeSection('Afternoon', timeGroups.afternoon, 'fas fa-sun text-orange-500');
               timelineDiv.appendChild(afternoonSection);
             }
             
             // Lunch
             const lunch = day.meals?.find(meal => meal.type.toLowerCase().includes('lunch'));
             if (lunch) {
               timelineDiv.appendChild(createMealCard(lunch, 'fas fa-utensils'));
             }
             
             // Evening
             if (timeGroups.evening.length > 0) {
               const eveningSection = createTimeSection('Evening', timeGroups.evening, 'fas fa-moon text-purple-500');
               timelineDiv.appendChild(eveningSection);
             }
             
             // Dinner
             const dinner = day.meals?.find(meal => meal.type.toLowerCase().includes('dinner'));
             if (dinner) {
               timelineDiv.appendChild(createMealCard(dinner, 'fas fa-wine-glass'));
             }
           }
           
           // Accommodation
           if (day.accommodation) {
             const accommodationCard = createAccommodationCard(day.accommodation);
             timelineDiv.appendChild(accommodationCard);
           }
           
           dayElement.appendChild(timelineDiv);
           itineraryDaysContainer.appendChild(dayElement);
         });
       }
       
       // Add tips
       const tipsList = document.getElementById('tips-list');
       tipsList.innerHTML = '';
       
       if (data.additionalTips && data.additionalTips.length > 0) {
         data.additionalTips.forEach((tip, index) => {
           const tipItem = document.createElement('li');
           tipItem.classList.add('flex', 'items-start', 'space-x-3', 'p-3', 'bg-base-200', 'rounded-box', 'mb-3', 'card-hover');
           tipItem.innerHTML = `
             <div class="flex-shrink-0">
               <div class="w-8 h-8 bg-primary text-primary-content rounded-full flex items-center justify-center font-bold text-sm">
                 ${index + 1}
               </div>
             </div>
             <div class="flex-1">
               <p class="text-sm">${tip}</p>
             </div>
           `;
           tipsList.appendChild(tipItem);
         });
       }
     }

     function createTimeSection(timeLabel, activities, iconClass) {
       const section = document.createElement('div');
       section.classList.add('time-block');
       
       const header = document.createElement('h4');
       header.classList.add('text-xl', 'font-semibold', 'mb-4', 'flex', 'items-center');
       header.innerHTML = `<i class="${iconClass} mr-2"></i>${timeLabel}`;
       section.appendChild(header);
       
       activities.forEach(activity => {
         const activityCard = createActivityCard(activity);
         section.appendChild(activityCard);
       });
       
       return section;
     }

     function createActivityCard(activity) {
       const card = document.createElement('div');
       card.classList.add('card', 'bg-base-100', 'shadow-md', 'mb-4', 'card-hover');
       
       card.innerHTML = `
         <div class="card-body p-4">
           <div class="flex justify-between items-start mb-2">
             <h5 class="card-title text-lg">${activity.activity}</h5>
             <div class="badge badge-primary">${activity.estimatedCost}</div>
           </div>
           <p class="text-sm text-gray-600 mb-2">
             <i class="fas fa-map-marker-alt mr-1"></i>
             ${activity.location}
           </p>
           <p class="text-sm mb-3">${activity.description}</p>
           ${activity.travelTime ? `
             <div class="flex items-center text-xs text-gray-500">
               <i class="fas fa-clock mr-1"></i>
               Travel time: ${activity.travelTime}
             </div>
           ` : ''}
         </div>
       `;
       
       return card;
     }

     function createMealCard(meal, iconClass) {
       const card = document.createElement('div');
       card.classList.add('card', 'bg-gradient-to-r', 'from-orange-100', 'to-red-100', 'shadow-md', 'mb-4', 'ml-6', 'card-hover');
       
       card.innerHTML = `
         <div class="card-body p-4">
           <div class="flex items-center justify-between mb-2">
             <h5 class="card-title text-lg flex items-center">
               <i class="${iconClass} mr-2 text-orange-600"></i>
               ${meal.type}
             </h5>
             <div class="badge badge-secondary">${meal.estimatedCost}</div>
           </div>
           <p class="font-semibold">${meal.recommendation}</p>
           <p class="text-sm text-gray-600">${meal.cuisine} • ${meal.location}</p>
         </div>
       `;
       
       return card;
     }

     function createAccommodationCard(accommodation) {
       const card = document.createElement('div');
       card.classList.add('card', 'bg-gradient-to-r', 'from-blue-100', 'to-purple-100', 'shadow-md', 'mt-6', 'card-hover');
       
       card.innerHTML = `
         <div class="card-body p-4">
           <h5 class="card-title text-lg flex items-center">
             <i class="fas fa-bed mr-2 text-blue-600"></i>
             Tonight's Stay: ${accommodation.name}
           </h5>
           <p class="text-sm text-gray-600">${accommodation.type} • ${accommodation.location}</p>
           <div class="badge badge-info mt-2">${accommodation.estimatedCost}</div>
         </div>
       `;
       
       return card;
     }

     function displayFlightData(flights) {
       const container = document.getElementById('flights-container');
       container.innerHTML = '';
       
       if (!flights || flights.length === 0) {
         container.innerHTML = '<div class="alert alert-info"><span>No flight options available at the moment.</span></div>';
         return;
       }
       
       flights.forEach(flight => {
         const flightCard = document.createElement('div');
         flightCard.classList.add('card', 'bg-base-100', 'shadow-lg', 'card-hover');
         
         flightCard.innerHTML = `
           <div class="card-body p-6">
             <div class="flex justify-between items-center mb-4">
               <div class="flex items-center">
                 <i class="fas fa-plane text-primary text-2xl mr-3"></i>
                 <div>
                   <h3 class="font-bold text-lg">${flight.airline}</h3>
                   <p class="text-sm text-gray-500">${flight.flightNumber}</p>
                 </div>
               </div>
               <div class="text-right">
                 <div class="text-2xl font-bold text-primary">${flight.price}</div>
                 <div class="text-sm text-gray-500">${flight.stops === 0 ? 'Non-stop' : flight.stops + ' stop(s)'}</div>
               </div>
             </div>
             
             <div class="grid grid-cols-3 gap-4 mb-4">
               <div class="text-center">
                 <div class="text-lg font-bold">${flight.departureTime}</div>
                 <div class="text-sm text-gray-500">${flight.departureAirport}</div>
               </div>
               <div class="text-center">
                 <i class="fas fa-arrow-right text-primary"></i>
                 <div class="text-sm text-gray-500 mt-1">${flight.duration}</div>
               </div>
               <div class="text-center">
                 <div class="text-lg font-bold">${flight.arrivalTime}</div>
                 <div class="text-sm text-gray-500">${flight.arrivalAirport}</div>
               </div>
             </div>
             
             <div class="card-actions justify-end">
               <button class="btn btn-outline btn-sm">View Details</button>
               <button class="btn btn-primary btn-sm">Book Now</button>
             </div>
           </div>
         `;
         
         container.appendChild(flightCard);
       });
     }

     function displayAccommodationData(accommodations) {
       const container = document.getElementById('accommodations-container');
       container.innerHTML = '';
       
       if (!accommodations || accommodations.length === 0) {
         container.innerHTML = '<div class="alert alert-info"><span>No accommodation options available at the moment.</span></div>';
         return;
       }
       
       accommodations.forEach(accommodation => {
         const accommodationCard = document.createElement('div');
         accommodationCard.classList.add('card', 'bg-base-100', 'shadow-lg', 'card-hover');
         
         // Generate star rating
         const rating = parseFloat(accommodation.rating);
         const fullStars = Math.floor(rating);
         const hasHalfStar = rating % 1 >= 0.5;
         let starsHtml = '';
         
         for (let i = 0; i < fullStars; i++) {
           starsHtml += '<i class="fas fa-star text-yellow-400"></i>';
         }
         if (hasHalfStar) {
           starsHtml += '<i class="fas fa-star-half-alt text-yellow-400"></i>';
         }
         
         accommodationCard.innerHTML = `
           <div class="card-body p-6">
             <h3 class="card-title text-xl mb-2">${accommodation.name}</h3>
             <div class="flex items-center mb-2">
               <span class="badge badge-outline mr-2">${accommodation.type}</span>
               <div class="flex items-center">
                 ${starsHtml}
                 <span class="ml-2 text-sm text-gray-500">${accommodation.rating}</span>
               </div>
             </div>
             <p class="text-sm text-gray-600 mb-3">
               <i class="fas fa-map-marker-alt mr-1"></i>
               ${accommodation.location}
             </p>
             <p class="text-sm mb-4">${accommodation.description}</p>
             
             <div class="mb-4">
               <p class="font-semibold mb-2">Amenities:</p>
               <div class="flex flex-wrap gap-1">
                 ${accommodation.amenities.map(amenity => `<span class="badge badge-sm">${amenity}</span>`).join('')}
               </div>
             </div>
             
             <div class="flex justify-between items-center">
               <div>
                 <div class="text-xl font-bold text-primary">${accommodation.pricePerNight}</div>
                 <div class="text-sm text-gray-500">per night</div>
               </div>
               <div class="text-right">
                 <div class="text-lg font-semibold">${accommodation.totalPrice}</div>
                 <div class="text-sm text-gray-500">total</div>
               </div>
             </div>
             
             <div class="card-actions justify-end mt-4">
               <button class="btn btn-outline btn-sm">View Details</button>
               <button class="btn btn-primary btn-sm">Book Now</button>
             </div>
           </div>
         `;
         
         container.appendChild(accommodationCard);
       });
     }

     function displayActivityData(activities) {
       const container = document.getElementById('activities-container');
       container.innerHTML = '';
       
       if (!activities || activities.length === 0) {
         container.innerHTML = '<div class="alert alert-info"><span>No activity recommendations available at the moment.</span></div>';
         return;
       }
       
       activities.forEach(activity => {
         const activityCard = document.createElement('div');
         activityCard.classList.add('card', 'bg-base-100', 'shadow-lg', 'card-hover');
         
         activityCard.innerHTML = `
           <div class="card-body p-6">
             <div class="flex justify-between items-start mb-3">
               <h3 class="card-title text-xl">${activity.name}</h3>
               <span class="badge badge-primary">${activity.category}</span>
             </div>
             
             <p class="text-sm text-gray-600 mb-2">
               <i class="fas fa-map-marker-alt mr-1"></i>
               ${activity.location}
             </p>
             
             <p class="text-sm mb-4">${activity.description}</p>
             
             <div class="grid grid-cols-3 gap-4 mb-4 text-center">
               <div>
                 <div class="text-lg font-bold text-primary">${activity.estimatedCost}</div>
                 <div class="text-xs text-gray-500">Cost</div>
               </div>
               <div>
                 <div class="text-lg font-bold text-secondary">${activity.duration}</div>
                 <div class="text-xs text-gray-500">Duration</div>
               </div>
               <div>
                 <div class="text-lg font-bold text-accent">${activity.bestTimeToVisit}</div>
                 <div class="text-xs text-gray-500">Best Time</div>
               </div>
             </div>
             
             <div class="card-actions justify-end">
               <button class="btn btn-outline btn-sm">Learn More</button>
               <button class="btn btn-primary btn-sm">Add to Plan</button>
             </div>
           </div>
         `;
         
         container.appendChild(activityCard);
       });
     }

     function displaySavedTrips(data) {
       const container = document.getElementById('saved-trips-container');
       container.innerHTML = '';
       
       const trips = data.itineraries || data.trips || data || [];
       
       if (!Array.isArray(trips) || trips.length === 0) {
         container.innerHTML = `
           <div class="col-span-full">
             <div class="card bg-base-100 shadow-lg">
               <div class="card-body text-center py-12">
                 <i class="fas fa-suitcase text-6xl text-gray-300 mb-4"></i>
                 <h3 class="text-2xl font-bold mb-2">No Saved Trips Yet</h3>
                 <p class="text-gray-500 mb-6">Start planning your first adventure and save it here!</p>
                 <button class="btn btn-primary" onclick="navigateToPlanTrip()">
                   <i class="fas fa-plus mr-2"></i>
                   Plan New Trip
                 </button>
               </div>
             </div>
           </div>
         `;
         return;
       }
       
       trips.forEach(trip => {
         const tripCard = document.createElement('div');
         tripCard.classList.add('card', 'bg-base-100', 'shadow-lg', 'card-hover');
         
         const createdDate = new Date(trip.createdAt).toLocaleDateString();
         const destination = trip.destination || trip.itinerary?.destination || 'Unknown Destination';
         const duration = trip.duration || trip.itinerary?.duration || 'Unknown Duration';
         
         tripCard.innerHTML = `
           <div class="card-body p-6">
             <h3 class="card-title text-xl mb-2">${trip.title || `Trip to ${destination}`}</h3>
             <p class="text-sm text-gray-600 mb-3">
               <i class="fas fa-map-marker-alt mr-1"></i>
               ${destination}
             </p>
             <p class="text-sm text-gray-600 mb-3">
               <i class="fas fa-calendar mr-1"></i>
               ${duration}
             </p>
             <p class="text-sm text-gray-600 mb-4">
               <i class="fas fa-clock mr-1"></i>
               Saved on ${createdDate}
             </p>
             
             <div class="card-actions justify-end">
               <button class="btn btn-outline btn-sm" onclick="viewSavedTrip('${trip._id}')">
                 <i class="fas fa-eye mr-1"></i>
                 View
               </button>
               <button class="btn btn-primary btn-sm" onclick="downloadSavedTrip('${trip._id}')">
                 <i class="fas fa-download mr-1"></i>
                 Download
               </button>
               <button class="btn btn-error btn-sm" onclick="deleteSavedTrip('${trip._id}')">
                 <i class="fas fa-trash mr-1"></i>
                 Delete
               </button>
             </div>
           </div>
         `;
         
         container.appendChild(tripCard);
       });
     }

     function displayUserStats(stats) {
       const container = document.getElementById('user-stats-container');
       
       container.innerHTML = `
         <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
           <div class="stat bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-box shadow-lg">
             <div class="stat-figure text-white opacity-80">
               <i class="fas fa-map text-2xl"></i>
             </div>
             <div class="stat-title text-blue-100">Total Trips</div>
             <div class="stat-value">${stats.totalTrips || 0}</div>
             <div class="stat-desc text-blue-100">Planned adventures</div>
           </div>
           
           <div class="stat bg-gradient-to-br from-green-500 to-green-600 text-white rounded-box shadow-lg">
             <div class="stat-figure text-white opacity-80">
               <i class="fas fa-download text-2xl"></i>
             </div>
             <div class="stat-title text-green-100">Downloads</div>
             <div class="stat-value">${stats.totalDownloads || 0}</div>
             <div class="stat-desc text-green-100">PDF itineraries</div>
           </div>
           
           <div class="stat bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-box shadow-lg">
             <div class="stat-figure text-white opacity-80">
               <i class="fas fa-calendar text-2xl"></i>
             </div>
             <div class="stat-title text-purple-100">Member Since</div>
             <div class="stat-value text-lg">${new Date(stats.memberSince).toLocaleDateString()}</div>
             <div class="stat-desc text-purple-100">Join date</div>
           </div>
           
           <div class="stat bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-box shadow-lg">
             <div class="stat-figure text-white opacity-80">
               <i class="fas fa-clock text-2xl"></i>
             </div>
             <div class="stat-title text-orange-100">Last Login</div>
             <div class="stat-value text-lg">${new Date(stats.lastLogin).toLocaleDateString()}</div>
             <div class="stat-desc text-orange-100">Recent activity</div>
           </div>
         </div>
         
         <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
           <div class="card bg-base-100 shadow-lg">
             <div class="card-body">
               <h3 class="card-title text-xl mb-4">
                 <i class="fas fa-chart-pie mr-2 text-primary"></i>
                 Travel Insights
               </h3>
               <div class="space-y-4">
                 <div class="flex justify-between items-center p-3 bg-base-200 rounded-box">
                   <span class="font-medium">Favorite Planning Time</span>
                   <span class="badge badge-primary">Evening</span>
                 </div>
                 <div class="flex justify-between items-center p-3 bg-base-200 rounded-box">
                   <span class="font-medium">Average Trip Duration</span>
                   <span class="badge badge-secondary">3-5 days</span>
                 </div>
                 <div class="flex justify-between items-center p-3 bg-base-200 rounded-box">
                   <span class="font-medium">Most Popular Interest</span>
                   <span class="badge badge-accent">Nature</span>
                 </div>
               </div>
             </div>
           </div>
           
           <div class="card bg-base-100 shadow-lg">
             <div class="card-body">
               <h3 class="card-title text-xl mb-4">
                 <i class="fas fa-trophy mr-2 text-primary"></i>
                 Achievements
               </h3>
               <div class="space-y-3">
                 <div class="flex items-center space-x-3 p-3 bg-yellow-50 rounded-box border border-yellow-200">
                   <i class="fas fa-star text-yellow-500 text-xl"></i>
                   <div>
                     <p class="font-medium">First Trip Planned</p>
                     <p class="text-sm text-gray-600">Welcome to the journey!</p>
                   </div>
                 </div>
                 ${stats.totalTrips >= 5 ? `
                 <div class="flex items-center space-x-3 p-3 bg-blue-50 rounded-box border border-blue-200">
                   <i class="fas fa-medal text-blue-500 text-xl"></i>
                   <div>
                     <p class="font-medium">Travel Enthusiast</p>
                     <p class="text-sm text-gray-600">Planned 5+ trips</p>
                   </div>
                 </div>
                 ` : ''}
                 ${stats.totalDownloads >= 3 ? `
                 <div class="flex items-center space-x-3 p-3 bg-green-50 rounded-box border border-green-200">
                   <i class="fas fa-download text-green-500 text-xl"></i>
                   <div>
                     <p class="font-medium">PDF Master</p>
                     <p class="text-sm text-gray-600">Downloaded 3+ itineraries</p>
                   </div>
                 </div>
                 ` : ''}
               </div>
             </div>
           </div>
         </div>
       `;
     }

     // ============================================================================
     // SAVED TRIPS MANAGEMENT
     // ============================================================================

     // Global functions for saved trips management
     window.viewSavedTrip = async function(tripId) {
       try {
         const response = await fetch(`/api/saved-itineraries/${tripId}`, {
           credentials: 'include'
         });
         
         if (!response.ok) {
           throw new Error('Failed to load trip details');
         }
         
         const data = await response.json();
         
         if (data.success && data.itinerary) {
           // Display the saved trip as current itinerary
           itineraryData = data.itinerary.itinerary;
           displayItinerary(data.itinerary.itinerary);
           
           navigateToResults();
           showNotification('Trip loaded successfully!', 'success');
         } else {
           throw new Error('Invalid trip data');
         }
       } catch (error) {
         console.error('Error viewing saved trip:', error);
         showNotification('Failed to load trip details.', 'error');
       }
     };

     window.downloadSavedTrip = async function(tripId) {
       try {
         const response = await fetch(`/api/saved-itineraries/${tripId}`, {
           credentials: 'include'
         });
         
         if (!response.ok) {
           throw new Error('Failed to load trip details');
         }
         
         const data = await response.json();
         
         if (data.success && data.itinerary) {
           // Generate PDF for the saved trip
           const pdfResponse = await fetch('/api/generate-pdf', {
             method: 'POST',
             headers: {
               'Content-Type': 'application/json'
             },
             credentials: 'include',
             body: JSON.stringify({ 
               itinerary: data.itinerary.itinerary,
               itineraryId: tripId
             })
           });
           
           if (pdfResponse.ok) {
             const blob = await pdfResponse.blob();
             const url = window.URL.createObjectURL(blob);
             const a = document.createElement('a');
             a.style.display = 'none';
             a.href = url;
             a.download = `${data.itinerary.title.replace(/[^a-zA-Z0-9]/g, '-')}.pdf`;
             document.body.appendChild(a);
             a.click();
             window.URL.revokeObjectURL(url);
             document.body.removeChild(a);
             
             showNotification('PDF downloaded successfully!', 'success');
           } else {
             throw new Error('Failed to generate PDF');
           }
         } else {
           throw new Error('Invalid trip data');
         }
       } catch (error) {
         console.error('Error downloading saved trip:', error);
         showNotification('Failed to download trip.', 'error');
       }
     };

     window.deleteSavedTrip = async function(tripId) {
       if (!confirm('Are you sure you want to delete this trip? This action cannot be undone.')) {
         return;
       }
       
       try {
         const response = await fetch(`/api/saved-itineraries/${tripId}`, {
           method: 'DELETE',
           credentials: 'include'
         });
         
         if (!response.ok) {
           throw new Error('Failed to delete trip');
         }
         
         const data = await response.json();
         
         if (data.success) {
           showNotification('Trip deleted successfully!', 'success');
           // Reload the saved trips
           loadSavedTrips();
         } else {
           throw new Error(data.message || 'Failed to delete trip');
         }
       } catch (error) {
         console.error('Error deleting saved trip:', error);
         showNotification('Failed to delete trip.', 'error');
       }
     };

     // Add search functionality to saved trips
     document.getElementById('trip-search')?.addEventListener('input', function() {
       clearTimeout(this.searchTimeout);
       this.searchTimeout = setTimeout(() => {
         loadSavedTrips();
       }, 500);
     });

     document.getElementById('trip-filter')?.addEventListener('change', function() {
       loadSavedTrips();
     });

     // ============================================================================
     // KEYBOARD NAVIGATION
     // ============================================================================

     // Add keyboard shortcuts
     document.addEventListener('keydown', function(e) {
       // Only activate shortcuts when not typing in inputs
       if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
         return;
       }
       
       // Alt + H - Home
       if (e.altKey && e.key === 'h') {
         e.preventDefault();
         navigateToHome();
       }
       
       // Alt + P - Plan Trip
       if (e.altKey && e.key === 'p') {
         e.preventDefault();
         navigateToPlanTrip();
       }
       
       // Alt + S - Saved Trips
       if (e.altKey && e.key === 's') {
         e.preventDefault();
         navigateToSavedTrips();
       }
       
       // Alt + T - Theme Toggle
       if (e.altKey && e.key === 't') {
         e.preventDefault();
         toggleTheme();
       }
       
       // Escape - Close modals/drawers
       if (e.key === 'Escape') {
         authModal.classList.add('hidden');
         document.getElementById('main-drawer').checked = false;
       }
     });

     // ============================================================================
     // ENHANCED FEATURES
     // ============================================================================

     // Auto-save form data to localStorage
     function saveFormData() {
       const formData = {
         destination: document.getElementById('destination')?.value || '',
         origin: document.getElementById('origin')?.value || '',
         startDate: document.getElementById('start-date')?.value || '',
         endDate: document.getElementById('end-date')?.value || '',
         budget: document.getElementById('budget')?.value || '',
         travelers: document.getElementById('travelers')?.value || '1',
         accommodationType: document.getElementById('accommodation-type')?.value || 'Mid-range',
         transportationType: document.getElementById('transportation-type')?.value || 'Public Transport',
         interests: Array.from(document.querySelectorAll('.interest-checkbox:checked')).map(cb => cb.value)
       };
       localStorage.setItem('travelPlannerFormData', JSON.stringify(formData));
     }

     // Load form data from localStorage
     function loadFormData() {
       const savedData = localStorage.getItem('travelPlannerFormData');
       if (savedData) {
         try {
           const formData = JSON.parse(savedData);
           
           if (document.getElementById('destination')) document.getElementById('destination').value = formData.destination || '';
           if (document.getElementById('origin')) document.getElementById('origin').value = formData.origin || '';
           if (document.getElementById('start-date')) document.getElementById('start-date').value = formData.startDate || '';
           if (document.getElementById('end-date')) document.getElementById('end-date').value = formData.endDate || '';
           if (document.getElementById('budget')) document.getElementById('budget').value = formData.budget || '';
           if (document.getElementById('travelers')) document.getElementById('travelers').value = formData.travelers || '1';
           if (document.getElementById('accommodation-type')) document.getElementById('accommodation-type').value = formData.accommodationType || 'Mid-range';
           if (document.getElementById('transportation-type')) document.getElementById('transportation-type').value = formData.transportationType || 'Public Transport';
           
           // Restore interest selections
           if (formData.interests) {
             formData.interests.forEach(interest => {
               const checkbox = document.querySelector(`.interest-checkbox[value="${interest}"]`);
               if (checkbox) checkbox.checked = true;
             });
           }
         } catch (error) {
           console.error('Error loading saved form data:', error);
         }
       }
     }

     // Auto-save form data on input changes
     document.addEventListener('input', function(e) {
       if (e.target.closest('#preferences-form')) {
         clearTimeout(window.formSaveTimeout);
         window.formSaveTimeout = setTimeout(saveFormData, 1000);
       }
     });

     // Set minimum date to today
     const today = new Date().toISOString().split('T')[0];
     if (document.getElementById('start-date')) {
       document.getElementById('start-date').min = today;
     }
     if (document.getElementById('end-date')) {
       document.getElementById('end-date').min = today;
     }

     // Update end date minimum when start date changes
     document.getElementById('start-date')?.addEventListener('change', function() {
       if (document.getElementById('end-date')) {
         document.getElementById('end-date').min = this.value;
       }
     });

     // ============================================================================
     // INITIALIZATION
     // ============================================================================

     // Initialize the app
     checkAuthStatus();
     loadFormData();
     
     // Set initial navigation state
     updateNavigation();
     
     console.log('🎉 AI Travel Planner initialized successfully!');
     console.log('📋 Keyboard shortcuts:');
     console.log('   Alt + H: Home');
     console.log('   Alt + P: Plan Trip');
     console.log('   Alt + S: Saved Trips');
     console.log('   Alt + T: Toggle Theme');
     console.log('   Escape: Close modals');
   });