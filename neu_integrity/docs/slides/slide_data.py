"""Gom số liệu cho bộ slide từ kết quả pipeline (chạy sau `neu-aip run` và `neu-aip evaluate new-class`).

    python docs/slides/slide_data.py   # ghi docs/slides/slide_data.json
"""
import json
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[2]
T = ROOT / "outputs" / "tables"
A = ROOT / "data" / "processed" / "artifacts"

summ = json.loads((T / "summary__within_cohort.json").read_text(encoding="utf-8"))
st = pd.read_parquet(A / "students__cross_cohort.parquet")
rated = st[st["is_rated"]]
coh = rated.groupby("cohort").agg(n=("tci", "size"), gpa=("nominal_gpa", "mean"), tci=("tci", "mean"))
coh = coh[coh["n"] >= 20].round(3)
g = pd.read_parquet(A / "grades__cross_cohort.parquet")
g = g[g["score_10"].notna() & (g["score_10"] > 0)]
yr = g.groupby("academic_year")[["score_10", "adjusted_score"]].mean().round(2)
gw = pd.read_parquet(A / "grades__within_cohort.parquet")
l170 = gw[(gw["class_key"] == "L0170") & gw["score_10"].notna()]

out = {
    "du_lieu": summ["du_lieu"],
    "mo_hinh": summ["mo_hinh_nang_luc_do_de"],
    "gp1": summ["giai_phap_1"],
    "gp2": summ["giai_phap_2"],
    "gp3": summ["giai_phap_3"],
    "khoa": {"labels": coh.index.tolist(), "gpa": coh["gpa"].tolist(), "tci": coh["tci"].tolist(),
             "chenh_gpa": round(float(coh["gpa"].max() - coh["gpa"].min()), 2),
             "chenh_tci": round(float(coh["tci"].max() - coh["tci"].min()), 2)},
    "nam": {"labels": yr.index.tolist(), "goc": yr["score_10"].tolist(),
            "hieu_chinh": yr["adjusted_score"].tolist()},
    "muc": {c: (rated[c].value_counts(normalize=True) * 100).round(1).to_dict()
            for c in ("nominal_band", "tci_band")},
    "l0170": {"tb": [round(l170["score_10"].mean(), 2), round(l170["adjusted_score"].mean(), 2)],
              "sd": [round(l170["score_10"].std(), 2), round(l170["adjusted_score"].std(), 2)],
              "a": [round((l170["score_10"] >= 8.5).mean(), 2),
                    round((l170["adjusted_score"] >= 8.5).mean(), 2)]},
    "quy_mo": pd.read_csv(T / "evaluation_scale.csv", encoding="utf-8-sig").to_dict(orient="records"),
}
(Path(__file__).parent / "slide_data.json").write_text(
    json.dumps(out, ensure_ascii=False, indent=1, default=float), encoding="utf-8")
print("ok")
