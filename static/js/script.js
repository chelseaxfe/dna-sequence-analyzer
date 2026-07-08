const sequenceInput = document.getElementById("sequence");
const charCount = document.getElementById("charCount");
const analyzeBtn = document.getElementById("analyzeBtn");
const exampleBtn = document.getElementById("exampleBtn");
const clearBtn = document.getElementById("clearBtn");
const errorMessage = document.getElementById("errorMessage");
const results = document.getElementById("results");

const EXAMPLE_SEQUENCE =
  "ATGGCCATTGTAATGGGCCGCTGAAAGGGTGCCCGATAGCTAGCTAGCTACGATCGATCGTAGCTAGCTAGCATCG";

const BASE_COLORS = {
  A: "#34d399",
  C: "#38bdf8",
  G: "#fbbf24",
  T: "#f472b6",
};

let frequencyChart = null;

function updateCharCount() {
  const cleaned = sequenceInput.value.replace(/\s+/g, "");
  charCount.textContent = `${cleaned.length} base${cleaned.length === 1 ? "" : "s"}`;
}

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.hidden = false;
  results.hidden = true;
}

function hideError() {
  errorMessage.hidden = true;
}

function renderResults(data) {
  document.getElementById("statLength").textContent = data.length;
  document.getElementById("statGC").textContent = `${data.gc_content}%`;
  document.getElementById("statAT").textContent = `${data.at_content}%`;
  document.getElementById("strandOriginal").textContent = data.sequence;
  document.getElementById("strandComplement").textContent = data.complement;
  document.getElementById("strandReverseComplement").textContent = data.reverse_complement;

  renderChart(data.counts);
  results.hidden = false;
}

function renderChart(counts) {
  const ctx = document.getElementById("frequencyChart").getContext("2d");
  const labels = ["A", "C", "G", "T"];
  const values = labels.map((base) => counts[base]);

  if (frequencyChart) {
    frequencyChart.destroy();
  }

  frequencyChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: "Count",
          data: values,
          backgroundColor: labels.map((base) => BASE_COLORS[base]),
          borderRadius: 6,
          maxBarThickness: 64,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: "#141b2d",
          borderColor: "#253049",
          borderWidth: 1,
          padding: 10,
          titleColor: "#e8ecf5",
          bodyColor: "#e8ecf5",
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: "#8b96ad", font: { family: "JetBrains Mono", size: 13 } },
        },
        y: {
          beginAtZero: true,
          grid: { color: "#253049" },
          ticks: { color: "#8b96ad", precision: 0 },
        },
      },
    },
  });
}

async function analyzeSequence() {
  const sequence = sequenceInput.value;

  analyzeBtn.disabled = true;
  analyzeBtn.textContent = "Analyzing...";

  try {
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sequence }),
    });
    const data = await response.json();

    if (!response.ok) {
      showError(data.error || "Something went wrong. Please try again.");
      return;
    }

    hideError();
    renderResults(data);
  } catch (err) {
    showError("Could not reach the server. Please try again.");
  } finally {
    analyzeBtn.disabled = false;
    analyzeBtn.textContent = "Analyze";
  }
}

function copyToClipboard(targetId, button) {
  const text = document.getElementById(targetId).textContent;
  navigator.clipboard.writeText(text).then(() => {
    const original = button.textContent;
    button.textContent = "Copied!";
    button.classList.add("copied");
    setTimeout(() => {
      button.textContent = original;
      button.classList.remove("copied");
    }, 1500);
  });
}

sequenceInput.addEventListener("input", updateCharCount);

analyzeBtn.addEventListener("click", analyzeSequence);

sequenceInput.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
    analyzeSequence();
  }
});

exampleBtn.addEventListener("click", () => {
  sequenceInput.value = EXAMPLE_SEQUENCE;
  updateCharCount();
  analyzeSequence();
});

clearBtn.addEventListener("click", () => {
  sequenceInput.value = "";
  updateCharCount();
  hideError();
  results.hidden = true;
});

document.querySelectorAll(".copy-btn").forEach((btn) => {
  btn.addEventListener("click", () => copyToClipboard(btn.dataset.target, btn));
});

updateCharCount();
