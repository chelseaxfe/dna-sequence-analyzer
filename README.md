# DNA Sequence Analyzer

A Flask web app for analyzing DNA sequences. Paste a sequence to get its
GC content, complementary strand, reverse complement, and a nucleotide
frequency chart.

## Features

- GC content and AT content percentages
- Complementary strand and reverse complement
- Nucleotide frequency bar chart (Chart.js)
- Input validation with clear error messages

## Setup

```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python app.py
```

Then open http://127.0.0.1:5000 in your browser.
