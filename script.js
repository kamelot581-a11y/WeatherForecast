// При загрузке страницы
window.addEventListener('DOMContentLoaded', () => {
    const savedCity = localStorage.getItem('lastCity');
    const resultDiv = document.getElementById('result');

    if (savedCity) {
        document.getElementById('cityInput').value = savedCity;
        getWeather(savedCity);
    } else {
        resultDiv.innerHTML = 'Определяем ваш город...';
        autoDetectLocation();
    }

    const resetBtn = document.getElementById('resetBtn');
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            localStorage.removeItem('lastCity');
            document.getElementById('cityInput').value = '';
            document.getElementById('result').innerHTML = '';
            autoDetectLocation();
        });
    }
});

function autoDetectLocation() {
    const resultDiv = document.getElementById('result');

    if (!navigator.geolocation) {
        resultDiv.innerHTML = 'Геолокация не поддерживается. Введите город вручную.';
        return;
    }

    navigator.geolocation.getCurrentPosition(
        async (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            
            const cityName = await getCityNameByCoords(lat, lon);
            const displayName = cityName || 'Ваш город';
            
            if (cityName) {
                localStorage.setItem('lastCity', cityName);
                document.getElementById('cityInput').value = cityName;
            }

            await fetchAndDisplayWeather(lat, lon, displayName);
        },
        (error) => {
            resultDiv.innerHTML = 'Не удалось определить город автоматически. Введите его в поле выше.';
        },
        { timeout: 5000 }
    );
}

async function getCityNameByCoords(lat, lon) {
    try {
        const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10&accept-language=ru`;
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'WeatherAppForFriends/1.0'
            }
        });
        const data = await response.json();
        
        if (data.address) {
            return data.address.city || data.address.town || data.address.village || data.address.state;
        }
        return null;
    } catch (error) {
        console.error('Ошибка геокодинга:', error);
        return null;
    }
}

document.getElementById('getWeatherBtn').addEventListener('click', () => {
    const city = document.getElementById('cityInput').value.trim();
    if (city) {
        getWeather(city);
    }
});

async function getWeather(city) {
    const resultDiv = document.getElementById('result');
    resultDiv.innerHTML = 'Загрузка...';

    try {
        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=ru`;
        const geoResponse = await fetch(geoUrl);
        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            resultDiv.innerHTML = 'Город не найден. Проверьте название.';
            return;
        }

        const { latitude, longitude, name } = geoData.results[0];
        localStorage.setItem('lastCity', name);

        await fetchAndDisplayWeather(latitude, longitude, name);
    } catch (error) {
        resultDiv.innerHTML = 'Ошибка при получении данных.';
        console.error(error);
    }
}

async function fetchAndDisplayWeather(lat, lon, displayName) {
    const resultDiv = document.getElementById('result'); setWeatherBackground(code);
    
    try {
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&timezone=auto`;
        const weatherResponse = await fetch(weatherUrl);
        const weatherData = await weatherResponse.json();

        const temp = weatherData.current.temperature_2m;
        const code = weatherData.current.weather_code;

        const weatherText = describeWeather(code);
        const emoji = getWeatherEmoji(code);

        resultDiv.innerHTML = `
            <span class="weather-icon">${emoji}</span>
            <div class="city-name">${displayName}</div>
            <div class="temp">${temp} °C</div>
            <div class="desc">${weatherText}</div>
        `;
    } catch (error) {
        resultDiv.innerHTML = 'Ошибка при получении данных.';
        console.error(error);
    }
}

function describeWeather(code) {
    if (code === 0) return 'Ясно';
    if (code >= 1 && code <= 3) return 'Переменная облачность';
    if (code >= 45 && code <= 48) return 'Туман';
    if (code >= 51 && code <= 67) return 'Дождь';
    if (code >= 71 && code <= 77) return 'Снег';
    if (code >= 80 && code <= 82) return 'Ливень';
    if (code >= 95) return 'Гроза';
    return 'Погода без описания';
}

function getWeatherEmoji(code) {
    if (code === 0) return '☀️';
    if (code >= 1 && code <= 3) return '⛅';
    if (code >= 45 && code <= 48) return '🌫️';
    if (code >= 51 && code <= 67) return '🌧️';
    if (code >= 71 && code <= 77) return '❄️';
    if (code >= 80 && code <= 82) return '🌦️';
    if (code >= 95) return '⛈️';
    return '🌡️';
}

function setWeatherBackground(code) {
    const body = document.body;
    body.classList.remove('weather-sunny', 'weather-cloudy', 'weather-rain', 'weather-snow', 'weather-storm', 'weather-fog');

    if (code === 0) {
        body.classList.add('weather-sunny');
    } else if (code >= 1 && code <= 3) {
        body.classList.add('weather-cloudy');
    } else if (code >= 45 && code <= 48) {
        body.classList.add('weather-fog');
    } else if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
        body.classList.add('weather-rain');
    } else if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) {
        body.classList.add('weather-snow');
    } else if (code >= 95) {
        body.classList.add('weather-storm');
    } else {
        body.classList.add('weather-cloudy');
    }
}