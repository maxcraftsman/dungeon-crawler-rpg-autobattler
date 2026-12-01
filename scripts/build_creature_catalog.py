"""Build the level-one catalog using the existing CreatureGenerator (Python 3.10+)."""
import argparse
from collections import Counter
from dataclasses import asdict
import json
from pathlib import Path
from random import Random
from creature_generator import CreatureGenerator, PROFILES, ELEMENTS, TIERS, WEIGHTS, VALUE_TARGETS, calculate_value

GENERATOR_COMMIT = "74961fd2ee0a6c4619a0e21e74cdbcda0117cc53"
NAMES = {
    "Dragon": [
        "Solwyrm",
        "Noctwyrm",
        "Tidewyrm",
        "Emberwyrm",
        "Thornwyrm",
        "Granwyrm"
    ],
    "Beast": [
        "Dawnclaw",
        "Duskfang",
        "Frostpaw",
        "Ashfang",
        "Briarhide",
        "Stonehoof"
    ],
    "Insect": [
        "Glowmoth",
        "Shadefly",
        "Crystalwasp",
        "Cinderhornet",
        "Acidmantis",
        "Obsidianbeetle"
    ],
    "Bird": [
        "Sunplume",
        "Eclipsewing",
        "Frostfeather",
        "Flarewing",
        "Leafwing",
        "Dunefalcon"
    ],
    "Demon": [
        "Luxbane",
        "Voidfiend",
        "Frostfiend",
        "Hellflare",
        "Blightfiend",
        "Riftfiend"
    ],
    "Fish": [
        "Pearlfin",
        "Inkfin",
        "Tidefin",
        "Boilfin",
        "Venomfin",
        "Coralfin"
    ],
    "Plant": [
        "Sunbloom",
        "Nightroot",
        "Frostvine",
        "Emberseed",
        "Briarthorn",
        "Rockroot"
    ],
    "Undead": [
        "Dawnwraith",
        "Soulshade",
        "Gravefrost",
        "Ashwraith",
        "Rotspore",
        "Bonequake"
    ],
    "Construct": [
        "Prismcore",
        "Nullcore",
        "Cryocore",
        "Thermocore",
        "Biocore",
        "Gravelcore"
    ]
}
EXCLUDED = ["Dragon:Water"]
DEFAULT_SEED = 20261201
STARTER = {
    "species_id": "aquand",
    "name": "Aquand",
    "creature_type": "Dragon",
    "element": "Water",
    "level": 1,
    "stage": "BABY",
    "max_hp": 10,
    "hp": 10,
    "max_mp": 10,
    "mp": 10,
    "initiative": 6
}
QUOTA = ["D"] * 30 + ["C"] * 12 + ["B"] * 5 + ["A"] * 2 + ["S"]

def build(seed=DEFAULT_SEED):
    generator = CreatureGenerator(seed)
    rng = Random(seed)
    pairs = [(kind, element) for kind in PROFILES for element in ELEMENTS
             if f"{kind}:{element}" not in EXCLUDED]
    pairs = rng.sample(pairs, len(QUOTA))
    quota = QUOTA.copy()
    rng.shuffle(quota)
    active_ids = [generator.generate(1, kind, element, tier).template_id
                  for (kind, element), tier in zip(pairs, quota)]
    templates = []
    for kind in PROFILES:
        for index, element in enumerate(ELEMENTS):
            for tier in TIERS:
                creature = asdict(generator.generate(1, kind, element, tier))
                creature.update(name=NAMES[kind][index], stage="BABY")
                templates.append(creature)
    by_id = {c["template_id"]: c for c in templates}
    active = [by_id[ident] for ident in active_ids]
    assert len(templates) == len(by_id) == 270
    assert len(active) == len(set(active_ids)) == 50
    assert len({c["magic_ability"] for c in active}) == 50
    assert Counter(c["tier"] for c in active) == Counter(QUOTA)
    assert {c['creature_type'] for c in active} == set(PROFILES)
    assert {c['element'] for c in active} == set(ELEMENTS)
    assert all(c["level"] == 1 and c["hp"] == c["max_hp"] and
               c["mp"] == c["max_mp"] and c["magic_mp_cost"] <= c["max_mp"]
               for c in templates)
    assert all(c['value'] == VALUE_TARGETS[c['tier']] == calculate_value(
        c['max_hp'], c['max_mp'], c['physical_power'] + c['physical_base_damage'],
        c['magic_base_damage'] // 2, c['initiative']) for c in templates)
    assert all(c['max_hp'] == (15 if c['tier'] == 'S' else 10) for c in templates)
    return dict(schema_version=2, generator_commit=GENERATOR_COMMIT, selection_seed=seed, level=1,
                rarity_weights=WEIGHTS, rarity_values=VALUE_TARGETS, starter=STARTER,
                active_template_ids=active_ids, templates=templates)

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--seed", type=int, default=DEFAULT_SEED)
    args = parser.parse_args()
    catalog = build(args.seed)
    path = Path(__file__).resolve().parents[1] / "src/data/creature_catalog.json"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    by_id = {c["template_id"]: c for c in catalog["templates"]}
    active = [by_id[ident] for ident in catalog["active_template_ids"]]
    path.with_name("creatures_level_1.json").write_text(json.dumps(active, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("OK: 50 active creatures, 270 templates, Aquand preserved separately")
