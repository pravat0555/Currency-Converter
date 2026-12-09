
const amountInput = document.getElementById("amount");
const fromCurrency = document.getElementById("fromCurrency");
const toCurrency = document.getElementById("toCurrency");

const convertBtn = document.getElementById("convertBtn");
const swapBtn = document.getElementById("swapBtn");

const result = document.getElementById("result");
const rateInfo = document.getElementById("rateInfo");
const errorMessage = document.getElementById("errorMessage");

const fromFlag = document.getElementById("fromFlag");
const toFlag = document.getElementById("toFlag");
const updateTime = document.getElementById("updateTime");

// Currency list
const currencies = {
    USD: "🇺🇸",
    INR: "🇮🇳",
    EUR: "🇪🇺",
    GBP: "🇬🇧",
    JPY: "🇯🇵",
    AUD: "🇦🇺",
    CAD: "🇨🇦",
    CNY: "🇨🇳",
    AED: "🇦🇪",
    SAR: "🇸🇦",
    SGD: "🇸🇬",
    CHF: "🇨🇭",
    NZD: "🇳🇿",
    PKR: "🇵🇰",
    BDT: "🇧🇩",
    ZAR: "🇿🇦",
    RUB: "🇷🇺",
    KRW: "🇰🇷",
    THB: "🇹🇭",
    MYR: "🇲🇾"
};

// Populate dropdowns
function loadCurrencies() {
    for (const code in currencies) {
        const option1 = document.createElement("option");
        const option2 = document.createElement("option");

        option1.value = code;
        option1.textContent = code;

        option2.value = code;
        option2.textContent = code;

        fromCurrency.appendChild(option1);
        toCurrency.appendChild(option2);
    }

    fromCurrency.value = "INR";
    toCurrency.value = "USD";

    updateFlags();
}

// Update country flags
function updateFlags() {
    fromFlag.textContent = currencies[fromCurrency.value];
    toFlag.textContent = currencies[toCurrency.value];
}

// Fetch exchange rates
async function convertCurrency() {
    const amount = Number(amountInput.value);
    const from = fromCurrency.value;
    const to = toCurrency.value;

    errorMessage.textContent = "";

    if (amountInput.value.trim() === "" ||
        !Number.isFinite(amount) || amount <= 0) {
        errorMessage.textContent = "Please enter a valid amount greater than zero.";
        return;
    }

    if (from === to) {
        result.textContent = `${amount.toFixed(2)} ${to}`;
        rateInfo.textContent = "Both currencies are the same.";
        updateTime.textContent = "Conversion completed";
        return;
    }

    convertBtn.disabled = true;
    convertBtn.textContent = "Converting...";

    try {
        const url = `https://open.er-api.com/v6/latest/${from}`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Unable to fetch exchange rates.");
        }

        const data = await response.json();

        if (data.result !== "success" || !data.rates[to]) {
            throw new Error("Exchange rate unavailable.");
        }

        const exchangeRate = data.rates[to];
        const convertedAmount = amount * exchangeRate;

        result.textContent =
            `${convertedAmount.toLocaleString("en-US", {
                maximumFractionDigits: 4
            })} ${to}`;

        rateInfo.textContent =
            `1 ${from} = ${exchangeRate.toFixed(4)} ${to}`;

        updateTime.textContent =
            `Updated: ${new Date(data.time_last_update_utc).toLocaleDateString()}`;

    } catch (error) {
        errorMessage.textContent =
            "Something went wrong. Please check your internet connection and try again.";

        result.textContent = "Conversion unavailable";
        rateInfo.textContent = "Unable to get exchange rates.";

    } finally {
        convertBtn.disabled = false;
        convertBtn.innerHTML = 'Convert Currency <span>→</span>';
    }
}

// Swap currencies
swapBtn.addEventListener("click", () => {
    const temp = fromCurrency.value;

    fromCurrency.value = toCurrency.value;
    toCurrency.value = temp;

    updateFlags();
    convertCurrency();
});

// Update flags when selection changes
fromCurrency.addEventListener("change", updateFlags);
toCurrency.addEventListener("change", updateFlags);

// Convert button
convertBtn.addEventListener("click", convertCurrency);

// Initial setup
loadCurrencies();
convertCurrency();
