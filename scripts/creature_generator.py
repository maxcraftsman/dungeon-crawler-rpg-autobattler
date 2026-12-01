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
# Level-one profiles: MP, final physical damage, neutral magic damage, Initiative.
# A physical action has Damage + physical_base_damage; the base is fixed at 1.
VALUE_TARGETS = {
    'D': 100,
    'C': 120,
    'B': 130,
    'A': 140,
    'S': 150,
}
PHYSICAL_BASE_DAMAGE = 1
# Internal budget, not a win-rate estimate: 2 HP + 2 MP + 5 physical + 5 magic + 5 initiative.
LEVEL_ONE_PROFILES = {
    'Dragon': (10, 3, 3, 6),
    'Beast': (10, 4, 2, 6),
    'Insect': (10, 3, 2, 7),
    'Bird': (10, 2, 2, 8),
    'Demon': (10, 3, 4, 5),
    'Fish': (15, 2, 3, 5),
    'Plant': (15, 2, 4, 4),
    'Undead': (10, 4, 3, 5),
    'Construct': (10, 5, 3, 4),
}
TIER_BONUSES = {
    'D': (0, 0, 0, 0),
    'C': (5, 1, 1, 0),
    'B': (5, 2, 1, 1),
    'A': (5, 2, 2, 2),
    'S': (5, 2, 2, 2),
}
# The original physical ability names are preserved separately from numeric profiles.
PROFILES = {
    'Dragon': 'Удар хвостом',
    'Beast': 'Поцарапать',
    'Insect': 'Укус',
    'Bird': 'Клювок',
    'Demon': 'Рывок',
    'Fish': 'Шлепок',
    'Plant': 'Хлыст',
    'Undead': 'Протыкание',
    'Construct': 'Дробящий удар',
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
    value: int
    initiative: int
    hp_stat: int
    max_hp: int
    hp: int
    max_mp: int
    mp: int
    physical_power: int
    physical_base_damage: int
    magic_power: int
    physical_ability: str
    magic_ability: str
    magic_base_damage: int
    magic_mp_cost: int

def calculate_value(hp: int, mp: int, physical_damage: int, magic_damage: int, initiative: int) -> int:
    """Budget of the level-one stat line, before items, elemental modifiers and depth scaling."""
    return 2 * hp + 2 * mp + 5 * physical_damage + 5 * magic_damage + 5 * initiative


def level_one_stats(creature_type: str, tier: str) -> tuple[int, int, int, int, int]:
    hp = 15 if tier == 'S' else 10
    mp, physical_damage, magic_power, initiative = (
        base + bonus for base, bonus in zip(LEVEL_ONE_PROFILES[creature_type], TIER_BONUSES[tier])
    )
    return hp, mp, physical_damage, magic_power, initiative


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
        hp1, mp1, physical1, magic1, initiative = level_one_stats(creature_type, tier)
        value = calculate_value(hp1, mp1, physical1, magic1, initiative)
        # Preserve the previous additive growth slope for HP, MP and Damage.
        # The base is recalibrated at Level 1; Initiative is level-independent.
        growth = (t + 10) * (level - 1)
        hp = hp1 + growth
        mp = mp1 + growth
        physical_power = physical1 - PHYSICAL_BASE_DAMAGE + growth
        # The spell base is fixed; the battle formula already scales with level.
        magic_base = 2 * magic1
        magic_power = magic1 * level
        cost = (3 * (10 + 11 * (level - 1)) + 4) // 5
        return Creature(f'{creature_type.lower()}_{element.lower()}_{tier.lower()}',
                        creature_type, element, tier, t, level, value, initiative,
                        hp, hp, hp, mp, mp, physical_power, PHYSICAL_BASE_DAMAGE,
                        magic_power, PROFILES[creature_type],
                        SPELLS[creature_type][ELEMENTS.index(element)], magic_base, cost)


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
    assert set(LEVEL_ONE_PROFILES) == set(PROFILES)
    assert VALUE_TARGETS == {'D': 100, 'C': 120, 'B': 130, 'A': 140, 'S': 150}
    ids = set()
    for kind in PROFILES:
        for element in ELEMENTS:
            for tier in TIERS:
                c = g.generate(1, kind, element, tier)
                ids.add(c.template_id)
                assert c.hp == c.max_hp == c.hp_stat == (15 if tier == 'S' else 10)
                assert c.mp == c.max_mp
                assert c.value == VALUE_TARGETS[tier]
                assert calculate_value(c.max_hp, c.max_mp, c.physical_power + c.physical_base_damage,
                                       c.magic_base_damage // 2, c.initiative) == c.value
                assert c.initiative > 0 and c.physical_power >= 0
                assert c.magic_mp_cost <= c.max_mp
                assert magic_damage(c, element) == c.magic_base_damage // 2
                assert magic_damage(c, STRONG[element]) == c.magic_base_damage
                weak = next(e for e in ELEMENTS if STRONG[e] == element)
                assert magic_damage(c, weak) == ceil(c.magic_base_damage / 4)
                for level in (2, 10, 100, 1000):
                    high = g.generate(level, kind, element, tier)
                    assert high.magic_base_damage == c.magic_base_damage
                    assert high.initiative == c.initiative and high.value == c.value
                    assert high.max_hp - c.max_hp == (level - 1) * (TIERS[tier] + 10)
                    assert high.magic_power == c.magic_power * level
                    assert high.physical_power - c.physical_power == (level - 1) * (TIERS[tier] + 10)
                    assert high.magic_mp_cost <= high.max_mp
    assert len(ids) == 270
    a, b = CreatureGenerator(42), CreatureGenerator(42)
    assert [a.generate(10) for _ in range(100)] == [b.generate(10) for _ in range(100)]
    print('OK: 270 templates, 54 spells, HP, initiative, exact tier Value, growth, elements, MP, reproducibility')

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
