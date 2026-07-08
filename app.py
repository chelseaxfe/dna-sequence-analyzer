import re

from flask import Flask, jsonify, render_template, request

app = Flask(__name__)

COMPLEMENT = {"A": "T", "T": "A", "C": "G", "G": "C"}
VALID_BASES = set(COMPLEMENT)


def clean_sequence(raw_sequence: str) -> str:
    return re.sub(r"\s+", "", raw_sequence.strip().upper())


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/analyze", methods=["POST"])
def analyze():
    payload = request.get_json(silent=True) or {}
    sequence = clean_sequence(payload.get("sequence", ""))

    if not sequence:
        return jsonify({"error": "Please enter a DNA sequence."}), 400

    invalid_chars = sorted(set(sequence) - VALID_BASES)
    if invalid_chars:
        return jsonify({
            "error": f"Invalid character(s) found: {', '.join(invalid_chars)}. "
                     "Only A, C, G, and T are allowed."
        }), 400

    length = len(sequence)
    counts = {base: sequence.count(base) for base in "ACGT"}
    gc_content = round((counts["G"] + counts["C"]) / length * 100, 2)
    at_content = round((counts["A"] + counts["T"]) / length * 100, 2)
    complement = "".join(COMPLEMENT[base] for base in sequence)
    reverse_complement = complement[::-1]
    frequencies = {base: round(count / length * 100, 2) for base, count in counts.items()}

    return jsonify({
        "sequence": sequence,
        "length": length,
        "gc_content": gc_content,
        "at_content": at_content,
        "complement": complement,
        "reverse_complement": reverse_complement,
        "counts": counts,
        "frequencies": frequencies,
    })


if __name__ == "__main__":
    app.run(debug=True)
