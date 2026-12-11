"""Check the unchanged JSON handoff with Draft 2020-12 and cross-file references."""
import json
from pathlib import Path
from jsonschema import Draft202012Validator

ROOT = Path(__file__).resolve().parents[1] / "src/data/goethe/handoff-v1"


def load(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


files = sorted((ROOT / "schemas").glob("*.schema.json"))
for schema_path in files:
    name = schema_path.name.removesuffix(".schema.json")
    if name.startswith(("data-", "exam-")):
        folder, stem = name.split("-", 1)
        data_path = ROOT / folder / (stem + ".json")
    else:
        data_path = ROOT / (name + ".json")
    Draft202012Validator(load(schema_path)).validate(load(data_path))

data = {p.stem: load(p) for p in (ROOT / "data").glob("*.json")}
for rows in data.values():
    if isinstance(rows, list):
        ids = [row["id"] for row in rows]
        assert len(ids) == len(set(ids))
valid_nodes = {row["id"] for row in data["mindmap_nodes"]}
valid_entries = {row["id"] for row in data["lexicon"]}
valid_topics = {row["id"] for row in data["topics"]}
valid_lessons = {row["id"] for row in data["grammar"]}
assert len(data["subtopics"]) == 365
assert all(row["id"] in valid_nodes and row["parent_node_id"] in valid_nodes for row in data["subtopics"])
for edge in data["mindmap_edges"]:
    assert edge["from_id"] in valid_nodes
    assert edge["to_id"] in valid_nodes | valid_entries
for exercise in data["exercises"]:
    assert exercise["topic_id"] is None or exercise["topic_id"] in valid_topics
    assert exercise["ref_id"] in valid_nodes | valid_entries | valid_lessons

candidate = load(ROOT / "exam/candidate.json")
key = {row["item_id"]: row for row in load(ROOT / "exam/answer_key.json")["items"]}
for module in ("lesen", "hoeren"):
    tasks = [item for part in candidate["modules"][module]["parts"] for item in part["items"]]
    assert len(tasks) == 30
    for part in candidate["modules"][module]["parts"]:
        for item in part["items"]:
            assert key[item["id"]]["module"] == module
            assert key[item["id"]]["correct_option_id"] in {option["id"] for option in item.get("options", part.get("options", []))}
scoring = load(ROOT / "exam/scoring.json")
assert scoring["objective"]["score_by_raw"] == [int(i * 3.33 + 0.5) for i in range(31)]
print(f"PASS · {len(files)} schemas, references, 60 question keys and 31 conversion scores.")
