// При загрузке страницы проверяем, есть ли сохраненный город
window.addEventListener('DOMContentLoaded', () => {
    const savedCity = localStorage.getItem('lastCity');
    if (savedCity) {
        document.getElementById('cityInput').value = savedCity;
        // Автоматически запрашиваем погоду для этого города
        getWeather(savedCity);
    }

    // Добавляем обработчик на кнопку сброса (если мы её добавим в HTML)
    const resetBtn = document.getElementById('resetBtn');
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            localStorage.removeItem('lastCity');
            document.getElementById('cityInput').value = '';
            document.getElementById('result').innerHTML = '';
        });
    }
});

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

        // Сохраняем город в память браузера
        localStorage.setItem('lastCity', name);

        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code&timezone=auto`;
        const weatherResponse = await fetch(weatherUrl);
        const weatherData = await weatherResponse.json();

        const temp = weatherData.current.temperature_2m;
        const code = weatherData.current.weather_code;

        const weatherText = describeWeather(code);
        const emoji = getWeatherEmoji(code);

        resultDiv.innerHTML = `
            <span class="weather-icon">${emoji}</span>
            <div class="city-name">${name}</div>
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
