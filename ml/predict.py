import sys
import json
import joblib
import pandas as pd

MODEL_PATH = "ml/skillswap_one_way_model.joblib"

def main():
    payload = json.load(sys.stdin)
    candidates = payload.get("candidates", [])

    if not candidates:
        print(json.dumps([]))
        return

    bundle = joblib.load(MODEL_PATH)
    model = bundle["model"]
    features = bundle["features"]

    data = pd.DataFrame(candidates)
    X = data[features]

    probabilities = model.predict_proba(X)[:, 1]

    results = []

    for candidate, probability in zip(candidates, probabilities):
        results.append({
            "id": candidate["id"],
            "score": round(float(probability) * 100, 2)
        })

    print(json.dumps(results))


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print(str(error), file=sys.stderr)
        sys.exit(1)