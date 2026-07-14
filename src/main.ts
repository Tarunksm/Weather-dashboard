import "./style.css";

const searchButton = document.querySelector(
  "#search-button",
) as HTMLButtonElement;

searchButton.addEventListener("click", () => {
  console.log("clicked");
  console.log(searchInput.value);
  getWeather(searchInput.value);
  searchInput.value = "";
});

const searchInput = document.querySelector("#search-input") as HTMLInputElement;

const savedSearches = localStorage.getItem("recentSearches");
const recentSearches: string[] = savedSearches ? JSON.parse(savedSearches) : [];
searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    const city = searchInput.value;
    getWeather(city);
    if (!city) {
      return;
    }
    searchInput.value = "";
  }
});
const recentSearchContainer = document.querySelector(
  "#recent-search",
) as HTMLElement;

function renderRecentSearches() {
  recentSearchContainer.innerHTML = "";

  recentSearches.forEach((recentSearch) => {
    const button = document.createElement("button");
    button.className =
      "bg-white/5 hover:bg-white/10 font-normal text-xl text-left w-full p-3 transition-all duration-200 rounded-xl";
    button.innerText = recentSearch;
    button.addEventListener("click", () => {
      getWeather(recentSearch);
    });
    recentSearchContainer.appendChild(button);
  });
}

async function getWeather(city: string) {
  try {
    searchButton.disabled = true;
    const apiKey = import.meta.env.VITE_WEATHER_API_KEY;
    console.log(apiKey);

    const URL = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

    const URL2 = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;

    const response = await fetch(URL);
    const data = await response.json();
    console.log(data);

    if (data.cod !== 200) {
      alert("City not found! Please enter a valid city");
      return;
    }

    if (data.cod === 200) {
      const historyIndex: number = recentSearches.indexOf(city);
      if (historyIndex !== -1) {
        recentSearches.splice(historyIndex, 1);
      }
      recentSearches.unshift(city);
      if (recentSearches.length > 3) {
        recentSearches.pop();
      }
      localStorage.setItem("recentSearches", JSON.stringify(recentSearches));
      renderRecentSearches();
    }

    const response2 = await fetch(URL2);
    const data2 = await response2.json();
    console.log(data2);
    const mainCity = document.querySelector("#main-city") as HTMLElement;

    mainCity.innerText = data.name;

    const temperature = document.querySelector("#temperature") as HTMLElement;

    temperature.innerText = `${data.main.temp}°C`;

    const feelsLike = document.querySelector("#feels-like") as HTMLElement;

    feelsLike.innerText = `${data.main.feels_like}°C `;

    const desc1 = document.querySelector("#desc1") as HTMLElement;

    desc1.innerText = data.weather[0].main;

    const desc2 = document.querySelector("#desc2") as HTMLElement;

    desc2.innerText = data.weather[0].description;

    const logoUrl = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

    const mainLogo = document.querySelector("#main-logo") as HTMLImageElement;

    mainLogo.src = logoUrl;

    const windSpeed = document.querySelector("#l-wind") as HTMLElement;

    const directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

    const windDirection = data.wind.deg;

    const windIndex = Math.round(windDirection / 45) % 8;

    const direction = directions[windIndex];

    windSpeed.innerText = `${(data.wind.speed * 3.6).toFixed(2)} Km/h ${direction}`;

    const humidity = document.querySelector("#l-humidity") as HTMLElement;

    humidity.innerText = `${data.main.humidity} %`;

    const pressure = document.querySelector("#l-pressure") as HTMLElement;

    pressure.innerText = `${data.main.pressure} hPa`;

    const hourCast = document.querySelector("#hour-cast") as HTMLElement;

    const totalTime = document.querySelector("#total-time") as HTMLElement;

    const timeStamp = data.dt * 1000;

    const lTime = new Date(timeStamp);

    totalTime.innerText = lTime.toLocaleString("en-IN", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
    });

    hourCast.innerHTML = "";
    data2.list.slice(0, 8).forEach((element: any, index: number) => {
      console.log(element.main.temp);
      const date = new Date(element.dt_txt);
      const time = date.toLocaleTimeString("en-IN", {
        hour: "numeric",
        minute: "2-digit",
      });
      const card = document.createElement("div");
      if (index === 7) {
        card.className =
          "flex flex-col gap-4 items-center border-white/35 shrink-0 px-4";
      } else {
        card.className =
          "flex flex-col gap-4 border-r items-center border-white/35 shrink-0 px-4";
      }

      card.innerHTML = `<p class="font-light">${time}</p>
                <img class="flex justify-center items-center"
                src="https://openweathermap.org/img/wn/${element.weather[0].icon}@2x.png"
                ></img>
                <p class="text-xl font-semibold">${element.main.temp}°C</p>
                <p>${element.pop * 100} %</p>`;
      hourCast.appendChild(card);
    });
    const dayCast = document.querySelector("#day-cast") as HTMLElement;
    dayCast.innerHTML = "";
    const dailyForecast = data2.list.filter((item: any) => {
      return item.dt_txt.includes("12:00:00");
    });
    dailyForecast.forEach((element: any, index: number) => {
      const date = new Date(element.dt_txt);
      const day = date.toLocaleDateString("en-IN", {
        weekday: "short",
      });
      const card = document.createElement("div");
      if (index === 4) {
        card.className =
          "flex flex-col gap-3 items-center border-white/35 px-4";
      } else {
        card.className =
          "flex flex-col gap-3 border-r items-center border-white/35 px-4";
      }

      card.innerHTML = `<p class="font-bold text-xl">${day}</p>
                <img src="https://openweathermap.org/img/wn/${element.weather[0].icon}@2x.png" class="flex justify-center items-center"></img>
                <div>
                  <p class="text-xl font-semibold">${element.main.temp_max}°C</p>
                  <p class="text-xl font-light">${element.main.temp_min}°C</p>
                </div>

                <p class="font-normal">${element.weather[0].main}</p>`;
      dayCast.appendChild(card);
    });
  } catch (error) {
    console.error(error);
    alert("Something went wrong! Please try again");
  } finally {
    searchButton.disabled = false;
  }
}

renderRecentSearches();

if (recentSearches.length > 0) {
  getWeather(recentSearches[0]);
} else {
  getWeather("Hyderabad");
}
