
const amount = document.getElementById("amount");
const fromCurrency = document.getElementById("fromCurrency");
const toCurrency = document.getElementById("toCurrency");

const convertBtn = document.getElementById("convertBtn");
const swapBtn = document.getElementById("swapBtn");
const clearBtn = document.getElementById("clearBtn");

const convertedAmount = document.getElementById("convertedAmount");
const exchangeRate = document.getElementById("exchangeRate");
const status = document.getElementById("status");
const updatedTime = document.getElementById("updatedTime");

async function convertCurrency() {
    const value = Number(amount.value);
    const from = fromCurrency.value;
    const to = toCurrency.value;

    status.textContent = "";
    updatedTime.textContent = "";

    if (amount.value.trim() === "" || !Number.isFinite(value) || value <= 0) {
        status.textContent = "Please enter a valid positive amount.";
        return;
    }

    if (from === to) {
        convertedAmount.textContent = new Intl.NumberFormat(
            "en-US",
            { maximumFractionDigits: 2 }
        ).format(value);

        exchangeRate.textContent = `1 ${from} = 1 ${to}`;
        status.textContent = "Conversion successful!";
        return;
    }

    convertBtn.disabled = true;
    convertBtn.textContent = "Loading...";

    try {
        const response = await fetch(
            `https://open.er-api.com/v6/latest/${from}`
        );

        if (!response.ok) {
            throw new Error("Unable to fetch exchange rates.");
        }

        const data = await response.json();

        if (data.result !== "success" || !data.rates[to]) {
            throw new Error("Exchange rate unavailable.");
        }

        const rate = data.rates[to];
        const result = value * rate;

        convertedAmount.textContent = new Intl.NumberFormat(
            "en-US",
            { maximumFractionDigits: 4 }
        ).format(result);

        exchangeRate.textContent =
            `1 ${from} = ${rate.toFixed(6)} ${to}`;

        status.textContent = "Conversion successful!";

        if (data.time_last_update_utc) {
            const date = new Date(data.time_last_update_utc);

            updatedTime.textContent =
                "Last updated: " + date.toLocaleString();
        }

    } catch (error) {
        status.textContent = error.message;
        convertedAmount.textContent = "0.00";
        exchangeRate.textContent = "Exchange rate unavailable.";
    } finally {
        convertBtn.disabled = false;
        convertBtn.textContent = "Convert Currency";
    }
}

// Convert button
convertBtn.addEventListener("click", convertCurrency);

// Swap currencies
swapBtn.addEventListener("click", () => {
    const temp = fromCurrency.value;

    fromCurrency.value = toCurrency.value;
    toCurrency.value = temp;

    status.textContent = "";
    updatedTime.textContent = "";
    convertedAmount.textContent = "0.00";
    exchangeRate.textContent = "Exchange rate will appear here";
});

// Clear button
clearBtn.addEventListener("click", () => {
    amount.value = "";
    fromCurrency.value = "INR";
    toCurrency.value = "USD";

    convertedAmount.textContent = "0.00";
    exchangeRate.textContent = "Exchange rate will appear here";
    status.textContent = "";
    updatedTime.textContent = "";
});

