"""Standalone creature generator, Python 3.10+, standard library only."""
from dataclasses import asdict, dataclass
from random import Random
import argparse
import json
from math import ceil

TIERS = {'D': 1, 'C': 2, 'B': 3, 'A': 4, 'S': 5}
WEIGHTS = {'D': 60, 'C': 25, 'B': 10, 'A': 4, 'S': 1}
STRONG = {'Light': 'Darkness', 'Darkness': 'Water', 'Water': 'Fire', 'Fire': 'Nature', 'Nature': 'Earth', 'Earth': 'Light'}
ELEMENTS = tuple(STRONG)
# HP, MP, physical power, magic power; each row sums to -4.
PROFILES = {
    'Dragon': ('Удар хвостом', (1, -2, 0, -3)),
    'Beast': ('Поцарапать', (0, -3, 1, -2)),
    'Insect': ('Укус', (-2, 1, 0, -3)),
    'Bird': ('Клювок', (-3, 0, 1, -2)),
    'Demon': ('Рывок', (-2, -1, -2, 1)),
    'Fish': ('Шлепок', (-1, 1, -2, -2)),
    'Plant': ('Хлыст', (1, 0, -3, -2)),
    'Undead': ('Протыкание', (0, -2, -1, -1)),
    'Construct': ('Дробящий удар', (1, -3, 1, -3)),
}
# Element order: Light, Darkness, Water, Fire, Nature, Earth.
SPELLS = {
    'Dragon': ('Солнечное дыхание', 'Дыхание бездны', 'Ледяное дыхание', 'Огненное дыхание', 'Ядовитое дыхание', 'Каменное дыхание'),
    'Beast': ('Лучистый рык', 'Рык кошмара', 'Морозные когти', 'Пламенные когти', 'Терновая ярость', 'Сейсмический топот'),
    'Insect': ('Световая пыльца', 'Рой теней', 'Кристальный яд', 'Раскалённое жало', 'Кислотный плевок', 'Обсидиановое жало'),
    'Bird': ('Солнечное перо', 'Крылья затмения', 'Морозное перо', 'Огненное перо', 'Листовой вихрь', 'Песчаный шквал'),
    'Demon': ('Кара света', 'Разлом бездны', 'Холод преисподней', 'Адское пламя', 'Порча чащи', 'Разлом земли'),
    'Fish': ('Луч глубин', 'Чернильная бездна', 'Приливная волна', 'Кипящий поток', 'Ядовитая слизь', 'Коралловый шип'),
    'Plant': ('Солнечное цветение', 'Чёрные корни', 'Морозная лоза', 'Пылающие семена', 'Шипы чащи', 'Каменные корни'),
    'Undead': ('Последний свет', 'Похищение души', 'Могильный иней', 'Погребальное пламя', 'Споры тления', 'Костяной обвал'),
    'Construct': ('Призматический луч', 'Импульс пустоты', 'Криогенный импульс', 'Термальный выброс', 'Биомагический разряд', 'Гравийная бомба'),
}

@dataclass(frozen=True)
class Creature:
    template_id: str
    creature_type: str
    element: str
    tier: str
    tier_id: int
    level: int
    hp_stat: int
    max_hp: int
    hp: int
    max_mp: int
    mp: int
    physical_power: int
    magic_power: int
    physical_ability: str
    magic_ability: str
    magic_base_damage: int
    magic_mp_cost: int

class CreatureGenerator:
    def __init__(self, seed: int | None = None):
        self.rng = Random(seed)

    def generate(self, level: int, creature_type: str | None = None, element: str | None = None, tier: str | None = None) -> Creature:
        if type(level) is not int or level < 1:
            raise ValueError('level must be an integer >= 1')
        for value, options, name in ((creature_type, PROFILES, 'creature_type'), (element, ELEMENTS, 'element'), (tier, TIERS, 'tier')):
            if value is not None and value not in options:
                raise ValueError(f'unknown {name}: {value}')
        if tier is None:
            tier = self.rng.choices(tuple(WEIGHTS), tuple(WEIGHTS.values()), k=1)[0]
        if creature_type is None:
            creature_type = self.rng.choice(tuple(PROFILES))
        if element is None:
            element = self.rng.choice(ELEMENTS)
        t = TIERS[tier]
        physical, offsets = PROFILES[creature_type]
        hp, mp, physical_power, magic_power = (b + (t + 10) * level for b in offsets)
        # Fixed per type/tier, not multiplied by level twice.
        magic_base = 2 * (offsets[3] + t + 10)
        # 60% of reference D-tier MP, rounded up, using integer arithmetic.
        cost = (3 * (10 + 11 * (level - 1)) + 4) // 5
        return Creature(f'{creature_type.lower()}_{element.lower()}_{tier.lower()}', creature_type, element, tier, t, level, hp, 5*hp, 5*hp, mp, mp, physical_power, magic_power, physical, SPELLS[creature_type][ELEMENTS.index(element)], magic_base, cost)


def element_multiplier(attacker: str, target: str) -> float:
    if attacker not in STRONG or target not in STRONG:
        raise ValueError('unknown element')
    if STRONG[attacker] == target:
        return 2.0
    if STRONG[target] == attacker:
        return 0.5
    return 1.0


def magic_damage(creature: Creature, target_element: str, item_bonus: int = 0) -> int:
    """Existing combat formula. Does not spend MP; caller checks and spends it."""
    return max(0, ceil((creature.level * creature.magic_base_damage / 2 + item_bonus) * element_multiplier(creature.element, target_element)))


def self_test():
    g = CreatureGenerator(42)
    assert sum(WEIGHTS.values()) == 100
    assert len({name for row in SPELLS.values() for name in row}) == 54
    assert all(sum(offsets) == -4 for _, offsets in PROFILES.values())
    ids = set()
    for kind in PROFILES:
        for element in ELEMENTS:
            for tier in TIERS:
                c = g.generate(1, kind, element, tier)
                ids.add(c.template_id)
                assert c.hp == c.max_hp and c.mp == c.max_mp
                assert c.magic_mp_cost <= c.max_mp
                assert magic_damage(c, element) == c.magic_base_damage // 2
                assert magic_damage(c, STRONG[element]) == c.magic_base_damage
                weak = next(e for e in ELEMENTS if STRONG[e] == element)
                assert magic_damage(c, weak) == ceil(c.magic_base_damage / 4)
                for level in (2, 10, 100, 1000):
                    high = g.generate(level, kind, element, tier)
                    assert high.magic_base_damage == c.magic_base_damage
                    assert high.physical_power - c.physical_power == (level - 1) * (TIERS[tier] + 10)
                    assert high.magic_mp_cost <= high.max_mp
    assert len(ids) == 270
    a, b = CreatureGenerator(42), CreatureGenerator(42)
    assert [a.generate(10) for _ in range(100)] == [b.generate(10) for _ in range(100)]
    print('OK: 270 templates, 54 spells, growth, elements, MP, reproducibility')

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--level', type=int, default=1)
    parser.add_argument('--seed', type=int)
    parser.add_argument('--type', choices=PROFILES)
    parser.add_argument('--element', choices=ELEMENTS)
    parser.add_argument('--tier', choices=TIERS)
    parser.add_argument('--count', type=int, default=1)
    parser.add_argument('--self-test', action='store_true')
    args = parser.parse_args()
    if args.self_test:
        self_test()
    else:
        if args.count < 1:
            parser.error('--count must be >= 1')
        g = CreatureGenerator(args.seed)
        print(json.dumps([asdict(g.generate(args.level, args.type, args.element, args.tier)) for _ in range(args.count)], ensure_ascii=False, indent=2))
