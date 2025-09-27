const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const locationBtn = document.getElementById('location-btn');
const loadingIndicator = document.getElementById('loading');
const weatherContent = document.getElementById('weather-content');
const errorMessage = document.getElementById('error-message');
const bodyEl = document.querySelector('body');

const cityNameEl = document.getElementById('city-name');
const localTimeEl = document.getElementById('local-time');
const weatherDescriptionEl = document.getElementById('weather-description');
const currentWeatherIconEl = document.getElementById('current-weather-icon');
const currentTempEl = document.getElementById('current-temp');
const apparentTempEl = document.getElementById('apparent-temp');
const humidityEl = document.getElementById('humidity');
const windSpeedEl = document.getElementById('wind-speed');
const sunriseTimeEl = document.getElementById('sunrise-time');
const sunsetTimeEl = document.getElementById('sunset-time');
const forecastContainer = document.getElementById('forecast-container');

// Modal elementlari
const detailsModalOverlay = document.getElementById('details-modal-overlay');
const modalCloseBtn = document.getElementById('modal-close-btn');
let fullDailyData = {}; // To'liq kunlik ma'lumotlarni saqlash uchun
let timeInterval;

// WMO ob-havo kodlari uchun izoh va ikonlar
const getWeatherInfo = (code, isDay = 1) => {
    const icons = {
        day: {
            '0': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke="#f59e0b" stroke-width="3"><circle cx="32" cy="32" r="10"/><path d="M32 2v6M32 56v6M2 32h6M56 32h6M9.86 9.86l4.24 4.24M49.9 49.9l4.24 4.24M9.86 54.14l4.24-4.24M49.9 14.1l4.24-4.24"/></svg>`,
            '1-2-3': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="3"><path d="M46.68 33.79A16.49 16.49 0 0121 28a16.35 16.35 0 01.7-4.47 11.5 11.5 0 10-1.2 23.27h26.43a11.75 11.75 0 0010-8.82 11.63 11.63 0 00-.25-14.19z" stroke="#e2e8f0" /><path d="M32.5 21.5a10 10 0 00-9.43 6.9A10.15 10.15 0 0023 28a10 10 0 00-1 .08M32.5 11.5a10 10 0 0110 10 10.15 10.15 0 01-1 .08" stroke="#f59e0b" /></svg>`,
            '45-48': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke="#e2e8f0" stroke-linecap="round" stroke-linejoin="round" stroke-width="3"><path d="M17 44h30M19 38h26M21 32h22M23 26h18"/></svg>`,
            '51-53-55-56-57': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="3"><path d="M46.5 31.5a12 12 0 01-24-3.46 12.08 12.08 0 01.7-4.47A8.5 8.5 0 0128.5 15a8.49 8.49 0 018.17 5.92" stroke="#e2e8f0"/><path d="M32.08 42.11l-2.16 4.33M38.08 42.11l-2.16 4.33" stroke="#0ea5e9"/></svg>`,
            '61-63-65-66-67': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="3"><path d="M46.5 31.5a12 12 0 01-24-3.46 12.08 12.08 0 01.7-4.47A8.5 8.5 0 0128.5 15a8.49 8.49 0 018.17 5.92" stroke="#e2e8f0"/><path d="M29.92 42.11l-2.16 4.33M36.08 42.11l-2.16 4.33M42.25 42.11l-2.16 4.33" stroke="#0ea5e9"/></svg>`,
            '71-73-75-77-85-86': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="3"><path d="M46.5 31.5a12 12 0 01-24-3.46 12.08 12.08 0 01.7-4.47A8.5 8.5 0 0128.5 15a8.49 8.49 0 018.17 5.92" stroke="#e2e8f0"/><path d="M29.92 45.11l-1.08-1.08 1.08-1.08-1.08-1.08 1.08-1.08M36.08 45.11l-1.08-1.08 1.08-1.08-1.08-1.08 1.08-1.08M42.25 45.11l-1.08-1.08 1.08-1.08-1.08-1.08 1.08-1.08" stroke="#ffffff"/></svg>`,
            '80-81-82': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="3"><path d="M46.5 31.5a12 12 0 01-24-3.46 12.08 12.08 0 01.7-4.47A8.5 8.5 0 0128.5 15a8.49 8.49 0 018.17 5.92" stroke="#e2e8f0"/><path d="M29.92 45.11l-2.16 4.33M36.08 45.11l-2.16 4.33" stroke="#0ea5e9"/></svg>`,
            '95-96-99': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="3"><path d="M47.92 34.11a12 12 0 01-24.58-1.63 12.21 12.21 0 01.78-4.59A8.5 8.5 0 0129.42 20a8.53 8.53 0 018.21 6" stroke="#e2e8f0"/><path d="M37.92 41.11l-6 8 8 9h-10" stroke="#f59e0b"/></svg>`
        },
        night: {
            '0': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke="#e2e8f0" stroke-linecap="round" stroke-linejoin="round" stroke-width="3"><path d="M43.64 45.64A16.5 16.5 0 1129.5 18a13.5 13.5 0 0014.14 27.64z"/></svg>`,
            '1-2-3': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="3"><path d="M46.5 31.5a12.19 12.19 0 01-1.33 5.48A12.5 12.5 0 0121 28a12.42 12.42 0 01.7-4.47A8.5 8.5 0 1028.5 15a8.41 8.41 0 00-1.05 4.21" stroke="#94a3b8"/><path d="M33.2 42.74A12.5 12.5 0 0121 28a10.5 10.5 0 0012.2 14.74z" stroke="#e2e8f0"/></svg>`,
            '45-48': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke="#94a3b8" stroke-linecap="round" stroke-linejoin="round" stroke-width="3"><path d="M17 44h30M19 38h26M21 32h22M23 26h18"/></svg>`,
            '51-53-55-56-57': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="3"><path d="M46.5 31.5a12.19 12.19 0 01-1.33 5.48A12.5 12.5 0 0121 28a12.42 12.42 0 01.7-4.47A8.5 8.5 0 1028.5 15a8.41 8.41 0 00-1.05 4.21" stroke="#94a3b8"/><path d="M33.2 42.74A12.5 12.5 0 0121 28a10.5 10.5 0 0012.2 14.74z" stroke="#e2e8f0"/><path d="M32.08 42.11l-2.16 4.33M38.08 42.11l-2.16 4.33" stroke="#0ea5e9"/></svg>`,
            '61-63-65-66-67': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="3"><path d="M46.5 31.5a12.19 12.19 0 01-1.33 5.48A12.5 12.5 0 0121 28a12.42 12.42 0 01.7-4.47A8.5 8.5 0 1028.5 15a8.41 8.41 0 00-1.05 4.21" stroke="#94a3b8"/><path d="M33.2 42.74A12.5 12.5 0 0121 28a10.5 10.5 0 0012.2 14.74z" stroke="#e2e8f0"/><path d="M29.92 42.11l-2.16 4.33M36.08 42.11l-2.16 4.33M42.25 42.11l-2.16 4.33" stroke="#0ea5e9"/></svg>`,
            '71-73-75-77-85-86': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="3"><path d="M46.5 31.5a12.19 12.19 0 01-1.33 5.48A12.5 12.5 0 0121 28a12.42 12.42 0 01.7-4.47A8.5 8.5 0 1028.5 15a8.41 8.41 0 00-1.05 4.21" stroke="#94a3b8"/><path d="M33.2 42.74A12.5 12.5 0 0121 28a10.5 10.5 0 0012.2 14.74z" stroke="#e2e8f0"/><path d="M29.92 45.11l-1.08-1.08 1.08-1.08-1.08-1.08 1.08-1.08M36.08 45.11l-1.08-1.08 1.08-1.08-1.08-1.08 1.08-1.08M42.25 45.11l-1.08-1.08 1.08-1.08-1.08-1.08 1.08-1.08" stroke="#ffffff"/></svg>`,
            '80-81-82': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="3"><path d="M46.5 31.5a12.19 12.19 0 01-1.33 5.48A12.5 12.5 0 0121 28a12.42 12.42 0 01.7-4.47A8.5 8.5 0 1028.5 15a8.41 8.41 0 00-1.05 4.21" stroke="#94a3b8"/><path d="M33.2 42.74A12.5 12.5 0 0121 28a10.5 10.5 0 0012.2 14.74z" stroke="#e2e8f0"/><path d="M29.92 45.11l-2.16 4.33M36.08 45.11l-2.16 4.33" stroke="#0ea5e9"/></svg>`,
            '95-96-99': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="3"><path d="M47.92 34.11a12 12 0 01-24.58-1.63 12.21 12.21 0 01.78-4.59A8.5 8.5 0 0129.42 20a8.53 8.53 0 018.21 6" stroke="#94a3b8"/><path d="M37.92 41.11l-6 8 8 9h-10" stroke="#f59e0b"/></svg>`
        }
    };
    
    const descriptions = { 0: "Ochiq osmon", 1: "Asosan ochiq", 2: "Qisman bulutli", 3: "Bulutli", 45: "Tuman", 48: "Muzlagan tuman", 51: "Yengil shivalash", 53: "O'rtacha shivalash", 55: "Kuchli shivalash", 56: "Yengil muzli shivalash", 57: "Kuchli muzli shivalash", 61: "Yengil yomg'ir", 63: "O'rtacha yomg'ir", 65: "Kuchli yomg'ir", 66: "Yengil muzli yomg'ir", 67: "Kuchli muzli yomg'ir", 71: "Yengil qor", 73: "O'rtacha qor", 75: "Kuchli qor", 77: "Qor donalari", 80: "Yengil jala", 81: "O'rtacha jala", 82: "Kuchli jala", 85: "Yengil qorli jala", 86: "Kuchli qorli jala", 95: "Momaqaldiroq", 96: "Yengil do'lli momaqaldiroq", 99: "Kuchli do'lli momaqaldiroq" };
    
    let iconSvg;
    const iconSet = isDay ? icons.day : icons.night;
    const dayIconSet = icons.day;

    if (code === 0) iconSvg = iconSet['0'] || dayIconSet['0'];
    else if (code >= 1 && code <= 3) iconSvg = iconSet['1-2-3'] || dayIconSet['1-2-3'];
    else if (code === 45 || code === 48) iconSvg = iconSet['45-48'] || dayIconSet['45-48'];
    else if ([51, 53, 55, 56, 57].includes(code)) iconSvg = iconSet['51-53-55-56-57'] || dayIconSet['51-53-55-56-57'];
    else if ([61, 63, 65, 66, 67].includes(code)) iconSvg = iconSet['61-63-65-66-67'] || dayIconSet['61-63-65-66-67'];
    else if ([71, 73, 75, 77, 85, 86].includes(code)) iconSvg = iconSet['71-73-75-77-85-86'] || dayIconSet['71-73-75-77-85-86'];
    else if ([80, 81, 82].includes(code)) iconSvg = iconSet['80-81-82'] || dayIconSet['80-81-82'];
    else if ([95, 96, 99].includes(code)) iconSvg = iconSet['95-96-99'] || dayIconSet['95-96-99'];
    else iconSvg = iconSet['1-2-3'] || dayIconSet['1-2-3']; 
    
    return { description: descriptions[code] || "Noma'lum", icon: iconSvg };
};

const fetchWeather = async (latitude, longitude, cityName, countryCode) => {
    try {
        weatherContent.classList.remove('visible');
        errorMessage.classList.add('hidden');
        loadingIndicator.classList.remove('hidden');
        loadingIndicator.classList.add('flex');
        
        const apiUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,apparent_temperature_max,apparent_temperature_min,wind_speed_10m_max&timezone=auto`;
        const response = await fetch(apiUrl);
        if (!response.ok) throw new Error("Ob-havo ma'lumotlarini yuklab bo'lmadi");
        const data = await response.json();
        
        fullDailyData = data.daily;
        displayWeather(data, cityName, countryCode);
        
    } catch (error) {
        console.error("Xatolik:", error);
        errorMessage.textContent = "Ob-havo ma'lumotlarini yuklashda xatolik yuz berdi.";
        errorMessage.classList.remove('hidden');
    } finally {
        loadingIndicator.classList.remove('flex');
        loadingIndicator.classList.add('hidden');
    }
};

const displayWeather = (data, cityName, countryCode) => {
    const { current, daily, timezone } = data;
    const weatherInfo = getWeatherInfo(current.weather_code, current.is_day);

    if (current.is_day) {
        bodyEl.classList.remove('night');
    } else {
        bodyEl.classList.add('night');
    }
    
    cityNameEl.innerHTML = `${cityName}${countryCode ? `, <span class="opacity-80">${countryCode}</span>` : ''}`;
    weatherDescriptionEl.textContent = weatherInfo.description;
    currentWeatherIconEl.innerHTML = weatherInfo.icon;
    currentTempEl.textContent = `${Math.round(current.temperature_2m)}°`;
    apparentTempEl.textContent = `${Math.round(current.apparent_temperature)}°C`;
    humidityEl.textContent = `${current.relative_humidity_2m}%`;
    windSpeedEl.textContent = `${Math.round(current.wind_speed_10m)} km/h`;
    
    const sunriseTime = new Date(daily.sunrise[0]).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit', timeZone: timezone });
    const sunsetTime = new Date(daily.sunset[0]).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit', timeZone: timezone });
    sunriseTimeEl.textContent = sunriseTime;
    sunsetTimeEl.textContent = sunsetTime;
    
    clearInterval(timeInterval);
    timeInterval = setInterval(() => {
        const now = new Date();
        localTimeEl.textContent = now.toLocaleTimeString('uz-UZ', {
            weekday: 'long', day: 'numeric', month: 'long',
            hour: '2-digit', minute: '2-digit',
            timeZone: timezone
        });
    }, 1000);
    
    forecastContainer.innerHTML = '';
    const weekdays = ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan'];
    
    for(let i=0; i<7; i++) {
        const dayData = daily.time[i];
        const date = new Date(dayData);
        const dayOfWeek = i === 0 ? "Bugun" : weekdays[date.getUTCDay()];
        const dayWeatherInfo = getWeatherInfo(daily.weather_code[i], 1);
        
        const forecastCard = document.createElement('div');
        forecastCard.className = 'forecast-card';
        forecastCard.setAttribute('data-index', i);
        forecastCard.innerHTML = `
            <div>
                <p class="font-semibold text-sm">${dayOfWeek}</p>
                <p class="text-xs opacity-70">${date.getUTCDate()}/${date.getUTCMonth() + 1}</p>
            </div>
            <div class="w-10 h-10 my-1">
                ${dayWeatherInfo.icon}
            </div>
            <div>
                <p class="font-bold text-base">${Math.round(daily.temperature_2m_max[i])}°</p>
                <p class="text-xs opacity-70">${Math.round(daily.temperature_2m_min[i])}°</p>
            </div>
        `;
        
        forecastCard.addEventListener('click', () => {
            showDetailsModal(i);
        });
        
        forecastContainer.appendChild(forecastCard);
    }
    
    weatherContent.classList.add('visible');
};

const searchCity = async () => {
    const city = cityInput.value.trim();
    if (!city) return;
    
    try {
        weatherContent.classList.remove('visible');
        errorMessage.classList.add('hidden');
        loadingIndicator.classList.remove('hidden');
        loadingIndicator.classList.add('flex');
        
        const geocodeUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
        const response = await fetch(geocodeUrl);
        const data = await response.json();
        
        if (data.results && data.results.length > 0) {
            const { latitude, longitude, name, country_code } = data.results[0];
            fetchWeather(latitude, longitude, name, country_code);
        } else {
            errorMessage.textContent = `"${city}" nomli shahar topilmadi.`;
            errorMessage.classList.remove('hidden');
            loadingIndicator.classList.remove('flex');
            loadingIndicator.classList.add('hidden');
        }
    } catch (error) {
        console.error("Shahar qidirishda xatolik:", error);
        errorMessage.textContent = "Shahar qidirishda xatolik yuz berdi. Internet aloqasini tekshiring.";
        errorMessage.classList.remove('hidden');
        loadingIndicator.classList.remove('flex');
        loadingIndicator.classList.add('hidden');
    }
};

const getUserLocation = () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(async (position) => {
            const { latitude, longitude } = position.coords;
            try {
                const reverseGeocodeUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`;
                const response = await fetch(reverseGeocodeUrl);
                const data = await response.json();
                const cityName = data.city || 'Hozirgi joylashuv';
                const countryCode = data.countryCode || '';
                fetchWeather(latitude, longitude, cityName, countryCode);
            } catch (error) {
                console.error("Reverse geocoding xatoligi:", error);
                fetchWeather(latitude, longitude, "Hozirgi Joylashuv", "");
            }
        }, (error) => {
            console.error("Geolokatsiya xatoligi:", error);
            errorMessage.textContent = "Joylashuvni aniqlab bo'lmadi. Ruxsat berilganligini tekshiring.";
            errorMessage.classList.remove('hidden');
        });
    } else {
        errorMessage.textContent = "Brauzeringiz geolokatsiyani qo'llab-quvvatlamaydi.";
        errorMessage.classList.remove('hidden');
    }
};

const showDetailsModal = (index) => {
    const weatherInfo = getWeatherInfo(fullDailyData.weather_code[index], 1);
    const date = new Date(fullDailyData.time[index]);

    const modalDate = document.getElementById('modal-date');
    const modalDay = document.getElementById('modal-day');
    const modalIcon = document.getElementById('modal-icon');
    const modalTemp = document.getElementById('modal-temp');
    const modalDescription = document.getElementById('modal-description');
    const modalApparentTemp = document.getElementById('modal-apparent-temp');
    const modalWindSpeed = document.getElementById('modal-wind-speed');
    const modalSunrise = document.getElementById('modal-sunrise');
    const modalSunset = document.getElementById('modal-sunset');

    modalDate.textContent = date.toLocaleDateString('uz-UZ', { day: 'numeric', month: 'long' });
    modalDay.textContent = date.toLocaleDateString('uz-UZ', { weekday: 'long' });
    modalIcon.innerHTML = weatherInfo.icon;
    modalDescription.textContent = weatherInfo.description;
    
    modalTemp.innerHTML = `${Math.round(fullDailyData.temperature_2m_max[index])}° <span class="opacity-70">${Math.round(fullDailyData.temperature_2m_min[index])}°</span>`;
    modalApparentTemp.innerHTML = `${Math.round(fullDailyData.apparent_temperature_max[index])}° <span class="opacity-70">${Math.round(fullDailyData.apparent_temperature_min[index])}°</span>`;
    modalWindSpeed.textContent = `${Math.round(fullDailyData.wind_speed_10m_max[index])} km/h`;
    
    modalSunrise.textContent = new Date(fullDailyData.sunrise[index]).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' });
    modalSunset.textContent = new Date(fullDailyData.sunset[index]).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' });

    detailsModalOverlay.classList.remove('hidden');
    setTimeout(() => {
        detailsModalOverlay.classList.add('visible');
    }, 10);
};

const hideDetailsModal = () => {
    detailsModalOverlay.classList.remove('visible');
    setTimeout(() => {
        detailsModalOverlay.classList.add('hidden');
    }, 300);
};

// Event Listeners
searchBtn.addEventListener('click', searchCity);
locationBtn.addEventListener('click', getUserLocation);
cityInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        searchCity();
    }
});

modalCloseBtn.addEventListener('click', hideDetailsModal);
detailsModalOverlay.addEventListener('click', (e) => {
    if (e.target === detailsModalOverlay) {
        hideDetailsModal();
    }
});

window.addEventListener('load', () => {
    fetchWeather(41.2995, 69.2401, 'Toshkent', 'UZ');
});