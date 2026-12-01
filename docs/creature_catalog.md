# Каталог существ — Level 1

Статус: 50 активных шаблонов интегрированы в боевой модуль v0.3.2; полный каталог из 270 шаблонов сохранён. Aquand используется отдельно. Актуальная интеграция описана в [PROJECT.md](../PROJECT.md), предварительные параметры — в [backlog](../backlog/game-design.md).

Источник: `scripts/creature_generator.py`, commit `74961fd2ee0a6c4619a0e21e74cdbcda0117cc53`.
Воспроизведение JSON: `python scripts/build_creature_catalog.py --seed 20261201`. Активная выборка отдельно: `src/data/creatures_level_1.json` (ровно 50 записей).

## Состав

50 новых активных шаблонов + стартовый Aquand. Полный каталог генератора содержит 270 шаблонов (9 типов × 6 стихий × 5 тиров), включая 220 неактивных. Aquand хранится отдельно и не входит в 270.

| Tier | Активных | Вес генератора |
|---|---:|---:|
| D | 30 | 60% |
| C | 12 | 25% |
| B | 5 | 10% |
| A | 2 | 4% |
| S | 1 | 1% |

Квоты каталога не являются вероятностями появления. Пул активных шаблонов и веса должны обрабатываться отдельно при реализации встреч. Имена и веса появления сохранены. Активная выборка перегенерирована с seed 20261201: 50 разных сочетаний Type × Element, без повторения стартовых заклинаний; Dragon/Water зарезервирован для Aquand. Тиры распределены случайно в рамках фиксированных квот.

## Aquand

Dragon / Water / BABY, Level 1, HP 10, MP 10, Initiative 6. Сохранены утверждённые характеристики. Tier, Damage, базовый урон физической атаки, конкретное стартовое заклинание и его баланс не определены. Не подменять Aquand шаблоном dragon_water_* автоматически.

## Баланс первого уровня

HP = 10 для D/C/B/A, 15 для S. Value — скрытый статический бюджет базового шаблона, не выводится в игровой UI. D=100, C=120, B=130, A=140, S=150. Точное соотношение бюджета S/D = 1.5; это не гарантия 50% преимущества по вероятности победы.

`Value = 2 × MaxHP + 2 × MaxMP + 5 × (Damage + PhysicalBaseDamage) + 5 × MagicNeutralDamage + 5 × Initiative`.

На Level 1 MagicNeutralDamage = MagicBaseDamage / 2. Предметы и стихии не входят в бюджет. PhysicalBaseDamage = 1 (новый балансный параметр); physical_power соответствует Damage. MP cost = 6 на первом уровне, как раньше. Initiative фиксируется по типу и тиру, не растёт с глубиной или уровнем. Бонусы C/B/A/S распределены детерминированно. У S все остальные параметры равны A, а дополнительные 5 HP дают оставшиеся 10 очков Value.

| Type | MP D | Physical total D | Magic neutral D | Initiative D |
|---|---:|---:|---:|---:|
| Dragon | 10 | 3 | 3 | 6 |
| Beast | 10 | 4 | 2 | 6 |
| Insect | 10 | 3 | 2 | 7 |
| Bird | 10 | 2 | 2 | 8 |
| Demon | 10 | 3 | 4 | 5 |
| Fish | 15 | 2 | 3 | 5 |
| Plant | 15 | 2 | 4 | 4 |
| Undead | 10 | 4 | 3 | 5 |
| Construct | 10 | 5 | 3 | 4 |

| Tier | Value | HP | MP bonus | Physical bonus | Magic neutral bonus | Initiative bonus |
|---|---:|---:|---:|---:|---:|---:|
| D | 100 | 10 | 0 | 0 | 0 | 0 |
| C | 120 | 10 | 5 | 1 | 1 | 0 |
| B | 130 | 10 | 5 | 2 | 1 | 1 |
| A | 140 | 10 | 5 | 2 | 2 | 2 |
| S | 150 | 15 | 5 | 2 | 2 | 2 |

Для уровней выше 1 сохраняется прежний наклон роста HP, MP и Damage: Stat(L) = Stat(1) + (TierId + 10) × (L − 1). MagicBaseDamage постоянный, магический урон масштабируется утверждённой формулой. Value остаётся индексом первого уровня, не пересчитывается для текущих характеристик. Соотношение фактической боевой эффективности на более высоких уровнях требует симуляций.

## Активные 50 существ

| ID | Name | Type | Element | Tier | HP | MP | Initiative | Damage | Physical base | Magic base | MP cost | Value | Physical ability | Magic ability |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|---|
| beast_nature_a | Briarhide | Beast | Nature | A | 10 | 15 | 8 | 5 | 1 | 8 | 6 | 140 | Поцарапать | Терновая ярость |
| insect_nature_d | Acidmantis | Insect | Nature | D | 10 | 10 | 7 | 2 | 1 | 4 | 6 | 100 | Укус | Кислотный плевок |
| construct_earth_d | Gravelcore | Construct | Earth | D | 10 | 10 | 4 | 4 | 1 | 6 | 6 | 100 | Дробящий удар | Гравийная бомба |
| insect_fire_a | Cinderhornet | Insect | Fire | A | 10 | 15 | 9 | 4 | 1 | 8 | 6 | 140 | Укус | Раскалённое жало |
| insect_darkness_d | Shadefly | Insect | Darkness | D | 10 | 10 | 7 | 2 | 1 | 4 | 6 | 100 | Укус | Рой теней |
| beast_earth_d | Stonehoof | Beast | Earth | D | 10 | 10 | 6 | 3 | 1 | 4 | 6 | 100 | Поцарапать | Сейсмический топот |
| dragon_earth_d | Granwyrm | Dragon | Earth | D | 10 | 10 | 6 | 2 | 1 | 6 | 6 | 100 | Удар хвостом | Каменное дыхание |
| beast_light_b | Dawnclaw | Beast | Light | B | 10 | 15 | 7 | 5 | 1 | 6 | 6 | 130 | Поцарапать | Лучистый рык |
| construct_water_s | Cryocore | Construct | Water | S | 15 | 15 | 6 | 6 | 1 | 10 | 6 | 150 | Дробящий удар | Криогенный импульс |
| beast_fire_c | Ashfang | Beast | Fire | C | 10 | 15 | 6 | 4 | 1 | 6 | 6 | 120 | Поцарапать | Пламенные когти |
| bird_fire_d | Flarewing | Bird | Fire | D | 10 | 10 | 8 | 1 | 1 | 4 | 6 | 100 | Клювок | Огненное перо |
| dragon_fire_c | Emberwyrm | Dragon | Fire | C | 10 | 15 | 6 | 3 | 1 | 8 | 6 | 120 | Удар хвостом | Огненное дыхание |
| fish_light_d | Pearlfin | Fish | Light | D | 10 | 15 | 5 | 1 | 1 | 6 | 6 | 100 | Шлепок | Луч глубин |
| insect_light_b | Glowmoth | Insect | Light | B | 10 | 15 | 8 | 4 | 1 | 6 | 6 | 130 | Укус | Световая пыльца |
| beast_darkness_c | Duskfang | Beast | Darkness | C | 10 | 15 | 6 | 4 | 1 | 6 | 6 | 120 | Поцарапать | Рык кошмара |
| bird_water_d | Frostfeather | Bird | Water | D | 10 | 10 | 8 | 1 | 1 | 4 | 6 | 100 | Клювок | Морозное перо |
| construct_light_d | Prismcore | Construct | Light | D | 10 | 10 | 4 | 4 | 1 | 6 | 6 | 100 | Дробящий удар | Призматический луч |
| fish_earth_c | Coralfin | Fish | Earth | C | 10 | 20 | 5 | 2 | 1 | 8 | 6 | 120 | Шлепок | Коралловый шип |
| bird_nature_d | Leafwing | Bird | Nature | D | 10 | 10 | 8 | 1 | 1 | 4 | 6 | 100 | Клювок | Листовой вихрь |
| insect_earth_c | Obsidianbeetle | Insect | Earth | C | 10 | 15 | 7 | 3 | 1 | 6 | 6 | 120 | Укус | Обсидиановое жало |
| demon_water_d | Frostfiend | Demon | Water | D | 10 | 10 | 5 | 2 | 1 | 8 | 6 | 100 | Рывок | Холод преисподней |
| plant_earth_d | Rockroot | Plant | Earth | D | 10 | 15 | 4 | 1 | 1 | 8 | 6 | 100 | Хлыст | Каменные корни |
| plant_water_d | Frostvine | Plant | Water | D | 10 | 15 | 4 | 1 | 1 | 8 | 6 | 100 | Хлыст | Морозная лоза |
| bird_darkness_c | Eclipsewing | Bird | Darkness | C | 10 | 15 | 8 | 2 | 1 | 6 | 6 | 120 | Клювок | Крылья затмения |
| fish_water_d | Tidefin | Fish | Water | D | 10 | 15 | 5 | 1 | 1 | 6 | 6 | 100 | Шлепок | Приливная волна |
| dragon_nature_d | Thornwyrm | Dragon | Nature | D | 10 | 10 | 6 | 2 | 1 | 6 | 6 | 100 | Удар хвостом | Ядовитое дыхание |
| fish_nature_d | Venomfin | Fish | Nature | D | 10 | 15 | 5 | 1 | 1 | 6 | 6 | 100 | Шлепок | Ядовитая слизь |
| plant_nature_d | Briarthorn | Plant | Nature | D | 10 | 15 | 4 | 1 | 1 | 8 | 6 | 100 | Хлыст | Шипы чащи |
| bird_light_c | Sunplume | Bird | Light | C | 10 | 15 | 8 | 2 | 1 | 6 | 6 | 120 | Клювок | Солнечное перо |
| undead_fire_b | Ashwraith | Undead | Fire | B | 10 | 15 | 6 | 5 | 1 | 8 | 6 | 130 | Протыкание | Погребальное пламя |
| dragon_light_d | Solwyrm | Dragon | Light | D | 10 | 10 | 6 | 2 | 1 | 6 | 6 | 100 | Удар хвостом | Солнечное дыхание |
| undead_water_d | Gravefrost | Undead | Water | D | 10 | 10 | 5 | 3 | 1 | 6 | 6 | 100 | Протыкание | Могильный иней |
| construct_fire_d | Thermocore | Construct | Fire | D | 10 | 10 | 4 | 4 | 1 | 6 | 6 | 100 | Дробящий удар | Термальный выброс |
| undead_nature_b | Rotspore | Undead | Nature | B | 10 | 15 | 6 | 5 | 1 | 8 | 6 | 130 | Протыкание | Споры тления |
| insect_water_d | Crystalwasp | Insect | Water | D | 10 | 10 | 7 | 2 | 1 | 4 | 6 | 100 | Укус | Кристальный яд |
| dragon_darkness_d | Noctwyrm | Dragon | Darkness | D | 10 | 10 | 6 | 2 | 1 | 6 | 6 | 100 | Удар хвостом | Дыхание бездны |
| construct_darkness_d | Nullcore | Construct | Darkness | D | 10 | 10 | 4 | 4 | 1 | 6 | 6 | 100 | Дробящий удар | Импульс пустоты |
| plant_darkness_c | Nightroot | Plant | Darkness | C | 10 | 20 | 4 | 2 | 1 | 10 | 6 | 120 | Хлыст | Чёрные корни |
| undead_light_d | Dawnwraith | Undead | Light | D | 10 | 10 | 5 | 3 | 1 | 6 | 6 | 100 | Протыкание | Последний свет |
| undead_earth_c | Bonequake | Undead | Earth | C | 10 | 15 | 5 | 4 | 1 | 8 | 6 | 120 | Протыкание | Костяной обвал |
| beast_water_c | Frostpaw | Beast | Water | C | 10 | 15 | 6 | 4 | 1 | 6 | 6 | 120 | Поцарапать | Морозные когти |
| demon_darkness_d | Voidfiend | Demon | Darkness | D | 10 | 10 | 5 | 2 | 1 | 8 | 6 | 100 | Рывок | Разлом бездны |
| demon_light_d | Luxbane | Demon | Light | D | 10 | 10 | 5 | 2 | 1 | 8 | 6 | 100 | Рывок | Кара света |
| plant_light_d | Sunbloom | Plant | Light | D | 10 | 15 | 4 | 1 | 1 | 8 | 6 | 100 | Хлыст | Солнечное цветение |
| plant_fire_c | Emberseed | Plant | Fire | C | 10 | 20 | 4 | 2 | 1 | 10 | 6 | 120 | Хлыст | Пылающие семена |
| fish_darkness_d | Inkfin | Fish | Darkness | D | 10 | 15 | 5 | 1 | 1 | 6 | 6 | 100 | Шлепок | Чернильная бездна |
| demon_fire_b | Hellflare | Demon | Fire | B | 10 | 15 | 6 | 4 | 1 | 10 | 6 | 130 | Рывок | Адское пламя |
| undead_darkness_d | Soulshade | Undead | Darkness | D | 10 | 10 | 5 | 3 | 1 | 6 | 6 | 100 | Протыкание | Похищение души |
| demon_nature_c | Blightfiend | Demon | Nature | C | 10 | 15 | 5 | 3 | 1 | 10 | 6 | 120 | Рывок | Порча чащи |
| fish_fire_d | Boilfin | Fish | Fire | D | 10 | 15 | 5 | 1 | 1 | 6 | 6 | 100 | Шлепок | Кипящий поток |

## Полный каталог — 270 шаблонов

Все строки описывают Level 1 / BABY. Имя семейства повторяется между тирами. Активные записи определяются массивом active_template_ids. Value приведён только в техническом каталоге для разработчиков.

| ID | Name | Type | Element | Tier | HP | MP | Initiative | Damage | Physical base | Magic base | MP cost | Value | Physical ability | Magic ability |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|---|
| dragon_light_d | Solwyrm | Dragon | Light | D | 10 | 10 | 6 | 2 | 1 | 6 | 6 | 100 | Удар хвостом | Солнечное дыхание |
| dragon_light_c | Solwyrm | Dragon | Light | C | 10 | 15 | 6 | 3 | 1 | 8 | 6 | 120 | Удар хвостом | Солнечное дыхание |
| dragon_light_b | Solwyrm | Dragon | Light | B | 10 | 15 | 7 | 4 | 1 | 8 | 6 | 130 | Удар хвостом | Солнечное дыхание |
| dragon_light_a | Solwyrm | Dragon | Light | A | 10 | 15 | 8 | 4 | 1 | 10 | 6 | 140 | Удар хвостом | Солнечное дыхание |
| dragon_light_s | Solwyrm | Dragon | Light | S | 15 | 15 | 8 | 4 | 1 | 10 | 6 | 150 | Удар хвостом | Солнечное дыхание |
| dragon_darkness_d | Noctwyrm | Dragon | Darkness | D | 10 | 10 | 6 | 2 | 1 | 6 | 6 | 100 | Удар хвостом | Дыхание бездны |
| dragon_darkness_c | Noctwyrm | Dragon | Darkness | C | 10 | 15 | 6 | 3 | 1 | 8 | 6 | 120 | Удар хвостом | Дыхание бездны |
| dragon_darkness_b | Noctwyrm | Dragon | Darkness | B | 10 | 15 | 7 | 4 | 1 | 8 | 6 | 130 | Удар хвостом | Дыхание бездны |
| dragon_darkness_a | Noctwyrm | Dragon | Darkness | A | 10 | 15 | 8 | 4 | 1 | 10 | 6 | 140 | Удар хвостом | Дыхание бездны |
| dragon_darkness_s | Noctwyrm | Dragon | Darkness | S | 15 | 15 | 8 | 4 | 1 | 10 | 6 | 150 | Удар хвостом | Дыхание бездны |
| dragon_water_d | Tidewyrm | Dragon | Water | D | 10 | 10 | 6 | 2 | 1 | 6 | 6 | 100 | Удар хвостом | Ледяное дыхание |
| dragon_water_c | Tidewyrm | Dragon | Water | C | 10 | 15 | 6 | 3 | 1 | 8 | 6 | 120 | Удар хвостом | Ледяное дыхание |
| dragon_water_b | Tidewyrm | Dragon | Water | B | 10 | 15 | 7 | 4 | 1 | 8 | 6 | 130 | Удар хвостом | Ледяное дыхание |
| dragon_water_a | Tidewyrm | Dragon | Water | A | 10 | 15 | 8 | 4 | 1 | 10 | 6 | 140 | Удар хвостом | Ледяное дыхание |
| dragon_water_s | Tidewyrm | Dragon | Water | S | 15 | 15 | 8 | 4 | 1 | 10 | 6 | 150 | Удар хвостом | Ледяное дыхание |
| dragon_fire_d | Emberwyrm | Dragon | Fire | D | 10 | 10 | 6 | 2 | 1 | 6 | 6 | 100 | Удар хвостом | Огненное дыхание |
| dragon_fire_c | Emberwyrm | Dragon | Fire | C | 10 | 15 | 6 | 3 | 1 | 8 | 6 | 120 | Удар хвостом | Огненное дыхание |
| dragon_fire_b | Emberwyrm | Dragon | Fire | B | 10 | 15 | 7 | 4 | 1 | 8 | 6 | 130 | Удар хвостом | Огненное дыхание |
| dragon_fire_a | Emberwyrm | Dragon | Fire | A | 10 | 15 | 8 | 4 | 1 | 10 | 6 | 140 | Удар хвостом | Огненное дыхание |
| dragon_fire_s | Emberwyrm | Dragon | Fire | S | 15 | 15 | 8 | 4 | 1 | 10 | 6 | 150 | Удар хвостом | Огненное дыхание |
| dragon_nature_d | Thornwyrm | Dragon | Nature | D | 10 | 10 | 6 | 2 | 1 | 6 | 6 | 100 | Удар хвостом | Ядовитое дыхание |
| dragon_nature_c | Thornwyrm | Dragon | Nature | C | 10 | 15 | 6 | 3 | 1 | 8 | 6 | 120 | Удар хвостом | Ядовитое дыхание |
| dragon_nature_b | Thornwyrm | Dragon | Nature | B | 10 | 15 | 7 | 4 | 1 | 8 | 6 | 130 | Удар хвостом | Ядовитое дыхание |
| dragon_nature_a | Thornwyrm | Dragon | Nature | A | 10 | 15 | 8 | 4 | 1 | 10 | 6 | 140 | Удар хвостом | Ядовитое дыхание |
| dragon_nature_s | Thornwyrm | Dragon | Nature | S | 15 | 15 | 8 | 4 | 1 | 10 | 6 | 150 | Удар хвостом | Ядовитое дыхание |
| dragon_earth_d | Granwyrm | Dragon | Earth | D | 10 | 10 | 6 | 2 | 1 | 6 | 6 | 100 | Удар хвостом | Каменное дыхание |
| dragon_earth_c | Granwyrm | Dragon | Earth | C | 10 | 15 | 6 | 3 | 1 | 8 | 6 | 120 | Удар хвостом | Каменное дыхание |
| dragon_earth_b | Granwyrm | Dragon | Earth | B | 10 | 15 | 7 | 4 | 1 | 8 | 6 | 130 | Удар хвостом | Каменное дыхание |
| dragon_earth_a | Granwyrm | Dragon | Earth | A | 10 | 15 | 8 | 4 | 1 | 10 | 6 | 140 | Удар хвостом | Каменное дыхание |
| dragon_earth_s | Granwyrm | Dragon | Earth | S | 15 | 15 | 8 | 4 | 1 | 10 | 6 | 150 | Удар хвостом | Каменное дыхание |
| beast_light_d | Dawnclaw | Beast | Light | D | 10 | 10 | 6 | 3 | 1 | 4 | 6 | 100 | Поцарапать | Лучистый рык |
| beast_light_c | Dawnclaw | Beast | Light | C | 10 | 15 | 6 | 4 | 1 | 6 | 6 | 120 | Поцарапать | Лучистый рык |
| beast_light_b | Dawnclaw | Beast | Light | B | 10 | 15 | 7 | 5 | 1 | 6 | 6 | 130 | Поцарапать | Лучистый рык |
| beast_light_a | Dawnclaw | Beast | Light | A | 10 | 15 | 8 | 5 | 1 | 8 | 6 | 140 | Поцарапать | Лучистый рык |
| beast_light_s | Dawnclaw | Beast | Light | S | 15 | 15 | 8 | 5 | 1 | 8 | 6 | 150 | Поцарапать | Лучистый рык |
| beast_darkness_d | Duskfang | Beast | Darkness | D | 10 | 10 | 6 | 3 | 1 | 4 | 6 | 100 | Поцарапать | Рык кошмара |
| beast_darkness_c | Duskfang | Beast | Darkness | C | 10 | 15 | 6 | 4 | 1 | 6 | 6 | 120 | Поцарапать | Рык кошмара |
| beast_darkness_b | Duskfang | Beast | Darkness | B | 10 | 15 | 7 | 5 | 1 | 6 | 6 | 130 | Поцарапать | Рык кошмара |
| beast_darkness_a | Duskfang | Beast | Darkness | A | 10 | 15 | 8 | 5 | 1 | 8 | 6 | 140 | Поцарапать | Рык кошмара |
| beast_darkness_s | Duskfang | Beast | Darkness | S | 15 | 15 | 8 | 5 | 1 | 8 | 6 | 150 | Поцарапать | Рык кошмара |
| beast_water_d | Frostpaw | Beast | Water | D | 10 | 10 | 6 | 3 | 1 | 4 | 6 | 100 | Поцарапать | Морозные когти |
| beast_water_c | Frostpaw | Beast | Water | C | 10 | 15 | 6 | 4 | 1 | 6 | 6 | 120 | Поцарапать | Морозные когти |
| beast_water_b | Frostpaw | Beast | Water | B | 10 | 15 | 7 | 5 | 1 | 6 | 6 | 130 | Поцарапать | Морозные когти |
| beast_water_a | Frostpaw | Beast | Water | A | 10 | 15 | 8 | 5 | 1 | 8 | 6 | 140 | Поцарапать | Морозные когти |
| beast_water_s | Frostpaw | Beast | Water | S | 15 | 15 | 8 | 5 | 1 | 8 | 6 | 150 | Поцарапать | Морозные когти |
| beast_fire_d | Ashfang | Beast | Fire | D | 10 | 10 | 6 | 3 | 1 | 4 | 6 | 100 | Поцарапать | Пламенные когти |
| beast_fire_c | Ashfang | Beast | Fire | C | 10 | 15 | 6 | 4 | 1 | 6 | 6 | 120 | Поцарапать | Пламенные когти |
| beast_fire_b | Ashfang | Beast | Fire | B | 10 | 15 | 7 | 5 | 1 | 6 | 6 | 130 | Поцарапать | Пламенные когти |
| beast_fire_a | Ashfang | Beast | Fire | A | 10 | 15 | 8 | 5 | 1 | 8 | 6 | 140 | Поцарапать | Пламенные когти |
| beast_fire_s | Ashfang | Beast | Fire | S | 15 | 15 | 8 | 5 | 1 | 8 | 6 | 150 | Поцарапать | Пламенные когти |
| beast_nature_d | Briarhide | Beast | Nature | D | 10 | 10 | 6 | 3 | 1 | 4 | 6 | 100 | Поцарапать | Терновая ярость |
| beast_nature_c | Briarhide | Beast | Nature | C | 10 | 15 | 6 | 4 | 1 | 6 | 6 | 120 | Поцарапать | Терновая ярость |
| beast_nature_b | Briarhide | Beast | Nature | B | 10 | 15 | 7 | 5 | 1 | 6 | 6 | 130 | Поцарапать | Терновая ярость |
| beast_nature_a | Briarhide | Beast | Nature | A | 10 | 15 | 8 | 5 | 1 | 8 | 6 | 140 | Поцарапать | Терновая ярость |
| beast_nature_s | Briarhide | Beast | Nature | S | 15 | 15 | 8 | 5 | 1 | 8 | 6 | 150 | Поцарапать | Терновая ярость |
| beast_earth_d | Stonehoof | Beast | Earth | D | 10 | 10 | 6 | 3 | 1 | 4 | 6 | 100 | Поцарапать | Сейсмический топот |
| beast_earth_c | Stonehoof | Beast | Earth | C | 10 | 15 | 6 | 4 | 1 | 6 | 6 | 120 | Поцарапать | Сейсмический топот |
| beast_earth_b | Stonehoof | Beast | Earth | B | 10 | 15 | 7 | 5 | 1 | 6 | 6 | 130 | Поцарапать | Сейсмический топот |
| beast_earth_a | Stonehoof | Beast | Earth | A | 10 | 15 | 8 | 5 | 1 | 8 | 6 | 140 | Поцарапать | Сейсмический топот |
| beast_earth_s | Stonehoof | Beast | Earth | S | 15 | 15 | 8 | 5 | 1 | 8 | 6 | 150 | Поцарапать | Сейсмический топот |
| insect_light_d | Glowmoth | Insect | Light | D | 10 | 10 | 7 | 2 | 1 | 4 | 6 | 100 | Укус | Световая пыльца |
| insect_light_c | Glowmoth | Insect | Light | C | 10 | 15 | 7 | 3 | 1 | 6 | 6 | 120 | Укус | Световая пыльца |
| insect_light_b | Glowmoth | Insect | Light | B | 10 | 15 | 8 | 4 | 1 | 6 | 6 | 130 | Укус | Световая пыльца |
| insect_light_a | Glowmoth | Insect | Light | A | 10 | 15 | 9 | 4 | 1 | 8 | 6 | 140 | Укус | Световая пыльца |
| insect_light_s | Glowmoth | Insect | Light | S | 15 | 15 | 9 | 4 | 1 | 8 | 6 | 150 | Укус | Световая пыльца |
| insect_darkness_d | Shadefly | Insect | Darkness | D | 10 | 10 | 7 | 2 | 1 | 4 | 6 | 100 | Укус | Рой теней |
| insect_darkness_c | Shadefly | Insect | Darkness | C | 10 | 15 | 7 | 3 | 1 | 6 | 6 | 120 | Укус | Рой теней |
| insect_darkness_b | Shadefly | Insect | Darkness | B | 10 | 15 | 8 | 4 | 1 | 6 | 6 | 130 | Укус | Рой теней |
| insect_darkness_a | Shadefly | Insect | Darkness | A | 10 | 15 | 9 | 4 | 1 | 8 | 6 | 140 | Укус | Рой теней |
| insect_darkness_s | Shadefly | Insect | Darkness | S | 15 | 15 | 9 | 4 | 1 | 8 | 6 | 150 | Укус | Рой теней |
| insect_water_d | Crystalwasp | Insect | Water | D | 10 | 10 | 7 | 2 | 1 | 4 | 6 | 100 | Укус | Кристальный яд |
| insect_water_c | Crystalwasp | Insect | Water | C | 10 | 15 | 7 | 3 | 1 | 6 | 6 | 120 | Укус | Кристальный яд |
| insect_water_b | Crystalwasp | Insect | Water | B | 10 | 15 | 8 | 4 | 1 | 6 | 6 | 130 | Укус | Кристальный яд |
| insect_water_a | Crystalwasp | Insect | Water | A | 10 | 15 | 9 | 4 | 1 | 8 | 6 | 140 | Укус | Кристальный яд |
| insect_water_s | Crystalwasp | Insect | Water | S | 15 | 15 | 9 | 4 | 1 | 8 | 6 | 150 | Укус | Кристальный яд |
| insect_fire_d | Cinderhornet | Insect | Fire | D | 10 | 10 | 7 | 2 | 1 | 4 | 6 | 100 | Укус | Раскалённое жало |
| insect_fire_c | Cinderhornet | Insect | Fire | C | 10 | 15 | 7 | 3 | 1 | 6 | 6 | 120 | Укус | Раскалённое жало |
| insect_fire_b | Cinderhornet | Insect | Fire | B | 10 | 15 | 8 | 4 | 1 | 6 | 6 | 130 | Укус | Раскалённое жало |
| insect_fire_a | Cinderhornet | Insect | Fire | A | 10 | 15 | 9 | 4 | 1 | 8 | 6 | 140 | Укус | Раскалённое жало |
| insect_fire_s | Cinderhornet | Insect | Fire | S | 15 | 15 | 9 | 4 | 1 | 8 | 6 | 150 | Укус | Раскалённое жало |
| insect_nature_d | Acidmantis | Insect | Nature | D | 10 | 10 | 7 | 2 | 1 | 4 | 6 | 100 | Укус | Кислотный плевок |
| insect_nature_c | Acidmantis | Insect | Nature | C | 10 | 15 | 7 | 3 | 1 | 6 | 6 | 120 | Укус | Кислотный плевок |
| insect_nature_b | Acidmantis | Insect | Nature | B | 10 | 15 | 8 | 4 | 1 | 6 | 6 | 130 | Укус | Кислотный плевок |
| insect_nature_a | Acidmantis | Insect | Nature | A | 10 | 15 | 9 | 4 | 1 | 8 | 6 | 140 | Укус | Кислотный плевок |
| insect_nature_s | Acidmantis | Insect | Nature | S | 15 | 15 | 9 | 4 | 1 | 8 | 6 | 150 | Укус | Кислотный плевок |
| insect_earth_d | Obsidianbeetle | Insect | Earth | D | 10 | 10 | 7 | 2 | 1 | 4 | 6 | 100 | Укус | Обсидиановое жало |
| insect_earth_c | Obsidianbeetle | Insect | Earth | C | 10 | 15 | 7 | 3 | 1 | 6 | 6 | 120 | Укус | Обсидиановое жало |
| insect_earth_b | Obsidianbeetle | Insect | Earth | B | 10 | 15 | 8 | 4 | 1 | 6 | 6 | 130 | Укус | Обсидиановое жало |
| insect_earth_a | Obsidianbeetle | Insect | Earth | A | 10 | 15 | 9 | 4 | 1 | 8 | 6 | 140 | Укус | Обсидиановое жало |
| insect_earth_s | Obsidianbeetle | Insect | Earth | S | 15 | 15 | 9 | 4 | 1 | 8 | 6 | 150 | Укус | Обсидиановое жало |
| bird_light_d | Sunplume | Bird | Light | D | 10 | 10 | 8 | 1 | 1 | 4 | 6 | 100 | Клювок | Солнечное перо |
| bird_light_c | Sunplume | Bird | Light | C | 10 | 15 | 8 | 2 | 1 | 6 | 6 | 120 | Клювок | Солнечное перо |
| bird_light_b | Sunplume | Bird | Light | B | 10 | 15 | 9 | 3 | 1 | 6 | 6 | 130 | Клювок | Солнечное перо |
| bird_light_a | Sunplume | Bird | Light | A | 10 | 15 | 10 | 3 | 1 | 8 | 6 | 140 | Клювок | Солнечное перо |
| bird_light_s | Sunplume | Bird | Light | S | 15 | 15 | 10 | 3 | 1 | 8 | 6 | 150 | Клювок | Солнечное перо |
| bird_darkness_d | Eclipsewing | Bird | Darkness | D | 10 | 10 | 8 | 1 | 1 | 4 | 6 | 100 | Клювок | Крылья затмения |
| bird_darkness_c | Eclipsewing | Bird | Darkness | C | 10 | 15 | 8 | 2 | 1 | 6 | 6 | 120 | Клювок | Крылья затмения |
| bird_darkness_b | Eclipsewing | Bird | Darkness | B | 10 | 15 | 9 | 3 | 1 | 6 | 6 | 130 | Клювок | Крылья затмения |
| bird_darkness_a | Eclipsewing | Bird | Darkness | A | 10 | 15 | 10 | 3 | 1 | 8 | 6 | 140 | Клювок | Крылья затмения |
| bird_darkness_s | Eclipsewing | Bird | Darkness | S | 15 | 15 | 10 | 3 | 1 | 8 | 6 | 150 | Клювок | Крылья затмения |
| bird_water_d | Frostfeather | Bird | Water | D | 10 | 10 | 8 | 1 | 1 | 4 | 6 | 100 | Клювок | Морозное перо |
| bird_water_c | Frostfeather | Bird | Water | C | 10 | 15 | 8 | 2 | 1 | 6 | 6 | 120 | Клювок | Морозное перо |
| bird_water_b | Frostfeather | Bird | Water | B | 10 | 15 | 9 | 3 | 1 | 6 | 6 | 130 | Клювок | Морозное перо |
| bird_water_a | Frostfeather | Bird | Water | A | 10 | 15 | 10 | 3 | 1 | 8 | 6 | 140 | Клювок | Морозное перо |
| bird_water_s | Frostfeather | Bird | Water | S | 15 | 15 | 10 | 3 | 1 | 8 | 6 | 150 | Клювок | Морозное перо |
| bird_fire_d | Flarewing | Bird | Fire | D | 10 | 10 | 8 | 1 | 1 | 4 | 6 | 100 | Клювок | Огненное перо |
| bird_fire_c | Flarewing | Bird | Fire | C | 10 | 15 | 8 | 2 | 1 | 6 | 6 | 120 | Клювок | Огненное перо |
| bird_fire_b | Flarewing | Bird | Fire | B | 10 | 15 | 9 | 3 | 1 | 6 | 6 | 130 | Клювок | Огненное перо |
| bird_fire_a | Flarewing | Bird | Fire | A | 10 | 15 | 10 | 3 | 1 | 8 | 6 | 140 | Клювок | Огненное перо |
| bird_fire_s | Flarewing | Bird | Fire | S | 15 | 15 | 10 | 3 | 1 | 8 | 6 | 150 | Клювок | Огненное перо |
| bird_nature_d | Leafwing | Bird | Nature | D | 10 | 10 | 8 | 1 | 1 | 4 | 6 | 100 | Клювок | Листовой вихрь |
| bird_nature_c | Leafwing | Bird | Nature | C | 10 | 15 | 8 | 2 | 1 | 6 | 6 | 120 | Клювок | Листовой вихрь |
| bird_nature_b | Leafwing | Bird | Nature | B | 10 | 15 | 9 | 3 | 1 | 6 | 6 | 130 | Клювок | Листовой вихрь |
| bird_nature_a | Leafwing | Bird | Nature | A | 10 | 15 | 10 | 3 | 1 | 8 | 6 | 140 | Клювок | Листовой вихрь |
| bird_nature_s | Leafwing | Bird | Nature | S | 15 | 15 | 10 | 3 | 1 | 8 | 6 | 150 | Клювок | Листовой вихрь |
| bird_earth_d | Dunefalcon | Bird | Earth | D | 10 | 10 | 8 | 1 | 1 | 4 | 6 | 100 | Клювок | Песчаный шквал |
| bird_earth_c | Dunefalcon | Bird | Earth | C | 10 | 15 | 8 | 2 | 1 | 6 | 6 | 120 | Клювок | Песчаный шквал |
| bird_earth_b | Dunefalcon | Bird | Earth | B | 10 | 15 | 9 | 3 | 1 | 6 | 6 | 130 | Клювок | Песчаный шквал |
| bird_earth_a | Dunefalcon | Bird | Earth | A | 10 | 15 | 10 | 3 | 1 | 8 | 6 | 140 | Клювок | Песчаный шквал |
| bird_earth_s | Dunefalcon | Bird | Earth | S | 15 | 15 | 10 | 3 | 1 | 8 | 6 | 150 | Клювок | Песчаный шквал |
| demon_light_d | Luxbane | Demon | Light | D | 10 | 10 | 5 | 2 | 1 | 8 | 6 | 100 | Рывок | Кара света |
| demon_light_c | Luxbane | Demon | Light | C | 10 | 15 | 5 | 3 | 1 | 10 | 6 | 120 | Рывок | Кара света |
| demon_light_b | Luxbane | Demon | Light | B | 10 | 15 | 6 | 4 | 1 | 10 | 6 | 130 | Рывок | Кара света |
| demon_light_a | Luxbane | Demon | Light | A | 10 | 15 | 7 | 4 | 1 | 12 | 6 | 140 | Рывок | Кара света |
| demon_light_s | Luxbane | Demon | Light | S | 15 | 15 | 7 | 4 | 1 | 12 | 6 | 150 | Рывок | Кара света |
| demon_darkness_d | Voidfiend | Demon | Darkness | D | 10 | 10 | 5 | 2 | 1 | 8 | 6 | 100 | Рывок | Разлом бездны |
| demon_darkness_c | Voidfiend | Demon | Darkness | C | 10 | 15 | 5 | 3 | 1 | 10 | 6 | 120 | Рывок | Разлом бездны |
| demon_darkness_b | Voidfiend | Demon | Darkness | B | 10 | 15 | 6 | 4 | 1 | 10 | 6 | 130 | Рывок | Разлом бездны |
| demon_darkness_a | Voidfiend | Demon | Darkness | A | 10 | 15 | 7 | 4 | 1 | 12 | 6 | 140 | Рывок | Разлом бездны |
| demon_darkness_s | Voidfiend | Demon | Darkness | S | 15 | 15 | 7 | 4 | 1 | 12 | 6 | 150 | Рывок | Разлом бездны |
| demon_water_d | Frostfiend | Demon | Water | D | 10 | 10 | 5 | 2 | 1 | 8 | 6 | 100 | Рывок | Холод преисподней |
| demon_water_c | Frostfiend | Demon | Water | C | 10 | 15 | 5 | 3 | 1 | 10 | 6 | 120 | Рывок | Холод преисподней |
| demon_water_b | Frostfiend | Demon | Water | B | 10 | 15 | 6 | 4 | 1 | 10 | 6 | 130 | Рывок | Холод преисподней |
| demon_water_a | Frostfiend | Demon | Water | A | 10 | 15 | 7 | 4 | 1 | 12 | 6 | 140 | Рывок | Холод преисподней |
| demon_water_s | Frostfiend | Demon | Water | S | 15 | 15 | 7 | 4 | 1 | 12 | 6 | 150 | Рывок | Холод преисподней |
| demon_fire_d | Hellflare | Demon | Fire | D | 10 | 10 | 5 | 2 | 1 | 8 | 6 | 100 | Рывок | Адское пламя |
| demon_fire_c | Hellflare | Demon | Fire | C | 10 | 15 | 5 | 3 | 1 | 10 | 6 | 120 | Рывок | Адское пламя |
| demon_fire_b | Hellflare | Demon | Fire | B | 10 | 15 | 6 | 4 | 1 | 10 | 6 | 130 | Рывок | Адское пламя |
| demon_fire_a | Hellflare | Demon | Fire | A | 10 | 15 | 7 | 4 | 1 | 12 | 6 | 140 | Рывок | Адское пламя |
| demon_fire_s | Hellflare | Demon | Fire | S | 15 | 15 | 7 | 4 | 1 | 12 | 6 | 150 | Рывок | Адское пламя |
| demon_nature_d | Blightfiend | Demon | Nature | D | 10 | 10 | 5 | 2 | 1 | 8 | 6 | 100 | Рывок | Порча чащи |
| demon_nature_c | Blightfiend | Demon | Nature | C | 10 | 15 | 5 | 3 | 1 | 10 | 6 | 120 | Рывок | Порча чащи |
| demon_nature_b | Blightfiend | Demon | Nature | B | 10 | 15 | 6 | 4 | 1 | 10 | 6 | 130 | Рывок | Порча чащи |
| demon_nature_a | Blightfiend | Demon | Nature | A | 10 | 15 | 7 | 4 | 1 | 12 | 6 | 140 | Рывок | Порча чащи |
| demon_nature_s | Blightfiend | Demon | Nature | S | 15 | 15 | 7 | 4 | 1 | 12 | 6 | 150 | Рывок | Порча чащи |
| demon_earth_d | Riftfiend | Demon | Earth | D | 10 | 10 | 5 | 2 | 1 | 8 | 6 | 100 | Рывок | Разлом земли |
| demon_earth_c | Riftfiend | Demon | Earth | C | 10 | 15 | 5 | 3 | 1 | 10 | 6 | 120 | Рывок | Разлом земли |
| demon_earth_b | Riftfiend | Demon | Earth | B | 10 | 15 | 6 | 4 | 1 | 10 | 6 | 130 | Рывок | Разлом земли |
| demon_earth_a | Riftfiend | Demon | Earth | A | 10 | 15 | 7 | 4 | 1 | 12 | 6 | 140 | Рывок | Разлом земли |
| demon_earth_s | Riftfiend | Demon | Earth | S | 15 | 15 | 7 | 4 | 1 | 12 | 6 | 150 | Рывок | Разлом земли |
| fish_light_d | Pearlfin | Fish | Light | D | 10 | 15 | 5 | 1 | 1 | 6 | 6 | 100 | Шлепок | Луч глубин |
| fish_light_c | Pearlfin | Fish | Light | C | 10 | 20 | 5 | 2 | 1 | 8 | 6 | 120 | Шлепок | Луч глубин |
| fish_light_b | Pearlfin | Fish | Light | B | 10 | 20 | 6 | 3 | 1 | 8 | 6 | 130 | Шлепок | Луч глубин |
| fish_light_a | Pearlfin | Fish | Light | A | 10 | 20 | 7 | 3 | 1 | 10 | 6 | 140 | Шлепок | Луч глубин |
| fish_light_s | Pearlfin | Fish | Light | S | 15 | 20 | 7 | 3 | 1 | 10 | 6 | 150 | Шлепок | Луч глубин |
| fish_darkness_d | Inkfin | Fish | Darkness | D | 10 | 15 | 5 | 1 | 1 | 6 | 6 | 100 | Шлепок | Чернильная бездна |
| fish_darkness_c | Inkfin | Fish | Darkness | C | 10 | 20 | 5 | 2 | 1 | 8 | 6 | 120 | Шлепок | Чернильная бездна |
| fish_darkness_b | Inkfin | Fish | Darkness | B | 10 | 20 | 6 | 3 | 1 | 8 | 6 | 130 | Шлепок | Чернильная бездна |
| fish_darkness_a | Inkfin | Fish | Darkness | A | 10 | 20 | 7 | 3 | 1 | 10 | 6 | 140 | Шлепок | Чернильная бездна |
| fish_darkness_s | Inkfin | Fish | Darkness | S | 15 | 20 | 7 | 3 | 1 | 10 | 6 | 150 | Шлепок | Чернильная бездна |
| fish_water_d | Tidefin | Fish | Water | D | 10 | 15 | 5 | 1 | 1 | 6 | 6 | 100 | Шлепок | Приливная волна |
| fish_water_c | Tidefin | Fish | Water | C | 10 | 20 | 5 | 2 | 1 | 8 | 6 | 120 | Шлепок | Приливная волна |
| fish_water_b | Tidefin | Fish | Water | B | 10 | 20 | 6 | 3 | 1 | 8 | 6 | 130 | Шлепок | Приливная волна |
| fish_water_a | Tidefin | Fish | Water | A | 10 | 20 | 7 | 3 | 1 | 10 | 6 | 140 | Шлепок | Приливная волна |
| fish_water_s | Tidefin | Fish | Water | S | 15 | 20 | 7 | 3 | 1 | 10 | 6 | 150 | Шлепок | Приливная волна |
| fish_fire_d | Boilfin | Fish | Fire | D | 10 | 15 | 5 | 1 | 1 | 6 | 6 | 100 | Шлепок | Кипящий поток |
| fish_fire_c | Boilfin | Fish | Fire | C | 10 | 20 | 5 | 2 | 1 | 8 | 6 | 120 | Шлепок | Кипящий поток |
| fish_fire_b | Boilfin | Fish | Fire | B | 10 | 20 | 6 | 3 | 1 | 8 | 6 | 130 | Шлепок | Кипящий поток |
| fish_fire_a | Boilfin | Fish | Fire | A | 10 | 20 | 7 | 3 | 1 | 10 | 6 | 140 | Шлепок | Кипящий поток |
| fish_fire_s | Boilfin | Fish | Fire | S | 15 | 20 | 7 | 3 | 1 | 10 | 6 | 150 | Шлепок | Кипящий поток |
| fish_nature_d | Venomfin | Fish | Nature | D | 10 | 15 | 5 | 1 | 1 | 6 | 6 | 100 | Шлепок | Ядовитая слизь |
| fish_nature_c | Venomfin | Fish | Nature | C | 10 | 20 | 5 | 2 | 1 | 8 | 6 | 120 | Шлепок | Ядовитая слизь |
| fish_nature_b | Venomfin | Fish | Nature | B | 10 | 20 | 6 | 3 | 1 | 8 | 6 | 130 | Шлепок | Ядовитая слизь |
| fish_nature_a | Venomfin | Fish | Nature | A | 10 | 20 | 7 | 3 | 1 | 10 | 6 | 140 | Шлепок | Ядовитая слизь |
| fish_nature_s | Venomfin | Fish | Nature | S | 15 | 20 | 7 | 3 | 1 | 10 | 6 | 150 | Шлепок | Ядовитая слизь |
| fish_earth_d | Coralfin | Fish | Earth | D | 10 | 15 | 5 | 1 | 1 | 6 | 6 | 100 | Шлепок | Коралловый шип |
| fish_earth_c | Coralfin | Fish | Earth | C | 10 | 20 | 5 | 2 | 1 | 8 | 6 | 120 | Шлепок | Коралловый шип |
| fish_earth_b | Coralfin | Fish | Earth | B | 10 | 20 | 6 | 3 | 1 | 8 | 6 | 130 | Шлепок | Коралловый шип |
| fish_earth_a | Coralfin | Fish | Earth | A | 10 | 20 | 7 | 3 | 1 | 10 | 6 | 140 | Шлепок | Коралловый шип |
| fish_earth_s | Coralfin | Fish | Earth | S | 15 | 20 | 7 | 3 | 1 | 10 | 6 | 150 | Шлепок | Коралловый шип |
| plant_light_d | Sunbloom | Plant | Light | D | 10 | 15 | 4 | 1 | 1 | 8 | 6 | 100 | Хлыст | Солнечное цветение |
| plant_light_c | Sunbloom | Plant | Light | C | 10 | 20 | 4 | 2 | 1 | 10 | 6 | 120 | Хлыст | Солнечное цветение |
| plant_light_b | Sunbloom | Plant | Light | B | 10 | 20 | 5 | 3 | 1 | 10 | 6 | 130 | Хлыст | Солнечное цветение |
| plant_light_a | Sunbloom | Plant | Light | A | 10 | 20 | 6 | 3 | 1 | 12 | 6 | 140 | Хлыст | Солнечное цветение |
| plant_light_s | Sunbloom | Plant | Light | S | 15 | 20 | 6 | 3 | 1 | 12 | 6 | 150 | Хлыст | Солнечное цветение |
| plant_darkness_d | Nightroot | Plant | Darkness | D | 10 | 15 | 4 | 1 | 1 | 8 | 6 | 100 | Хлыст | Чёрные корни |
| plant_darkness_c | Nightroot | Plant | Darkness | C | 10 | 20 | 4 | 2 | 1 | 10 | 6 | 120 | Хлыст | Чёрные корни |
| plant_darkness_b | Nightroot | Plant | Darkness | B | 10 | 20 | 5 | 3 | 1 | 10 | 6 | 130 | Хлыст | Чёрные корни |
| plant_darkness_a | Nightroot | Plant | Darkness | A | 10 | 20 | 6 | 3 | 1 | 12 | 6 | 140 | Хлыст | Чёрные корни |
| plant_darkness_s | Nightroot | Plant | Darkness | S | 15 | 20 | 6 | 3 | 1 | 12 | 6 | 150 | Хлыст | Чёрные корни |
| plant_water_d | Frostvine | Plant | Water | D | 10 | 15 | 4 | 1 | 1 | 8 | 6 | 100 | Хлыст | Морозная лоза |
| plant_water_c | Frostvine | Plant | Water | C | 10 | 20 | 4 | 2 | 1 | 10 | 6 | 120 | Хлыст | Морозная лоза |
| plant_water_b | Frostvine | Plant | Water | B | 10 | 20 | 5 | 3 | 1 | 10 | 6 | 130 | Хлыст | Морозная лоза |
| plant_water_a | Frostvine | Plant | Water | A | 10 | 20 | 6 | 3 | 1 | 12 | 6 | 140 | Хлыст | Морозная лоза |
| plant_water_s | Frostvine | Plant | Water | S | 15 | 20 | 6 | 3 | 1 | 12 | 6 | 150 | Хлыст | Морозная лоза |
| plant_fire_d | Emberseed | Plant | Fire | D | 10 | 15 | 4 | 1 | 1 | 8 | 6 | 100 | Хлыст | Пылающие семена |
| plant_fire_c | Emberseed | Plant | Fire | C | 10 | 20 | 4 | 2 | 1 | 10 | 6 | 120 | Хлыст | Пылающие семена |
| plant_fire_b | Emberseed | Plant | Fire | B | 10 | 20 | 5 | 3 | 1 | 10 | 6 | 130 | Хлыст | Пылающие семена |
| plant_fire_a | Emberseed | Plant | Fire | A | 10 | 20 | 6 | 3 | 1 | 12 | 6 | 140 | Хлыст | Пылающие семена |
| plant_fire_s | Emberseed | Plant | Fire | S | 15 | 20 | 6 | 3 | 1 | 12 | 6 | 150 | Хлыст | Пылающие семена |
| plant_nature_d | Briarthorn | Plant | Nature | D | 10 | 15 | 4 | 1 | 1 | 8 | 6 | 100 | Хлыст | Шипы чащи |
| plant_nature_c | Briarthorn | Plant | Nature | C | 10 | 20 | 4 | 2 | 1 | 10 | 6 | 120 | Хлыст | Шипы чащи |
| plant_nature_b | Briarthorn | Plant | Nature | B | 10 | 20 | 5 | 3 | 1 | 10 | 6 | 130 | Хлыст | Шипы чащи |
| plant_nature_a | Briarthorn | Plant | Nature | A | 10 | 20 | 6 | 3 | 1 | 12 | 6 | 140 | Хлыст | Шипы чащи |
| plant_nature_s | Briarthorn | Plant | Nature | S | 15 | 20 | 6 | 3 | 1 | 12 | 6 | 150 | Хлыст | Шипы чащи |
| plant_earth_d | Rockroot | Plant | Earth | D | 10 | 15 | 4 | 1 | 1 | 8 | 6 | 100 | Хлыст | Каменные корни |
| plant_earth_c | Rockroot | Plant | Earth | C | 10 | 20 | 4 | 2 | 1 | 10 | 6 | 120 | Хлыст | Каменные корни |
| plant_earth_b | Rockroot | Plant | Earth | B | 10 | 20 | 5 | 3 | 1 | 10 | 6 | 130 | Хлыст | Каменные корни |
| plant_earth_a | Rockroot | Plant | Earth | A | 10 | 20 | 6 | 3 | 1 | 12 | 6 | 140 | Хлыст | Каменные корни |
| plant_earth_s | Rockroot | Plant | Earth | S | 15 | 20 | 6 | 3 | 1 | 12 | 6 | 150 | Хлыст | Каменные корни |
| undead_light_d | Dawnwraith | Undead | Light | D | 10 | 10 | 5 | 3 | 1 | 6 | 6 | 100 | Протыкание | Последний свет |
| undead_light_c | Dawnwraith | Undead | Light | C | 10 | 15 | 5 | 4 | 1 | 8 | 6 | 120 | Протыкание | Последний свет |
| undead_light_b | Dawnwraith | Undead | Light | B | 10 | 15 | 6 | 5 | 1 | 8 | 6 | 130 | Протыкание | Последний свет |
| undead_light_a | Dawnwraith | Undead | Light | A | 10 | 15 | 7 | 5 | 1 | 10 | 6 | 140 | Протыкание | Последний свет |
| undead_light_s | Dawnwraith | Undead | Light | S | 15 | 15 | 7 | 5 | 1 | 10 | 6 | 150 | Протыкание | Последний свет |
| undead_darkness_d | Soulshade | Undead | Darkness | D | 10 | 10 | 5 | 3 | 1 | 6 | 6 | 100 | Протыкание | Похищение души |
| undead_darkness_c | Soulshade | Undead | Darkness | C | 10 | 15 | 5 | 4 | 1 | 8 | 6 | 120 | Протыкание | Похищение души |
| undead_darkness_b | Soulshade | Undead | Darkness | B | 10 | 15 | 6 | 5 | 1 | 8 | 6 | 130 | Протыкание | Похищение души |
| undead_darkness_a | Soulshade | Undead | Darkness | A | 10 | 15 | 7 | 5 | 1 | 10 | 6 | 140 | Протыкание | Похищение души |
| undead_darkness_s | Soulshade | Undead | Darkness | S | 15 | 15 | 7 | 5 | 1 | 10 | 6 | 150 | Протыкание | Похищение души |
| undead_water_d | Gravefrost | Undead | Water | D | 10 | 10 | 5 | 3 | 1 | 6 | 6 | 100 | Протыкание | Могильный иней |
| undead_water_c | Gravefrost | Undead | Water | C | 10 | 15 | 5 | 4 | 1 | 8 | 6 | 120 | Протыкание | Могильный иней |
| undead_water_b | Gravefrost | Undead | Water | B | 10 | 15 | 6 | 5 | 1 | 8 | 6 | 130 | Протыкание | Могильный иней |
| undead_water_a | Gravefrost | Undead | Water | A | 10 | 15 | 7 | 5 | 1 | 10 | 6 | 140 | Протыкание | Могильный иней |
| undead_water_s | Gravefrost | Undead | Water | S | 15 | 15 | 7 | 5 | 1 | 10 | 6 | 150 | Протыкание | Могильный иней |
| undead_fire_d | Ashwraith | Undead | Fire | D | 10 | 10 | 5 | 3 | 1 | 6 | 6 | 100 | Протыкание | Погребальное пламя |
| undead_fire_c | Ashwraith | Undead | Fire | C | 10 | 15 | 5 | 4 | 1 | 8 | 6 | 120 | Протыкание | Погребальное пламя |
| undead_fire_b | Ashwraith | Undead | Fire | B | 10 | 15 | 6 | 5 | 1 | 8 | 6 | 130 | Протыкание | Погребальное пламя |
| undead_fire_a | Ashwraith | Undead | Fire | A | 10 | 15 | 7 | 5 | 1 | 10 | 6 | 140 | Протыкание | Погребальное пламя |
| undead_fire_s | Ashwraith | Undead | Fire | S | 15 | 15 | 7 | 5 | 1 | 10 | 6 | 150 | Протыкание | Погребальное пламя |
| undead_nature_d | Rotspore | Undead | Nature | D | 10 | 10 | 5 | 3 | 1 | 6 | 6 | 100 | Протыкание | Споры тления |
| undead_nature_c | Rotspore | Undead | Nature | C | 10 | 15 | 5 | 4 | 1 | 8 | 6 | 120 | Протыкание | Споры тления |
| undead_nature_b | Rotspore | Undead | Nature | B | 10 | 15 | 6 | 5 | 1 | 8 | 6 | 130 | Протыкание | Споры тления |
| undead_nature_a | Rotspore | Undead | Nature | A | 10 | 15 | 7 | 5 | 1 | 10 | 6 | 140 | Протыкание | Споры тления |
| undead_nature_s | Rotspore | Undead | Nature | S | 15 | 15 | 7 | 5 | 1 | 10 | 6 | 150 | Протыкание | Споры тления |
| undead_earth_d | Bonequake | Undead | Earth | D | 10 | 10 | 5 | 3 | 1 | 6 | 6 | 100 | Протыкание | Костяной обвал |
| undead_earth_c | Bonequake | Undead | Earth | C | 10 | 15 | 5 | 4 | 1 | 8 | 6 | 120 | Протыкание | Костяной обвал |
| undead_earth_b | Bonequake | Undead | Earth | B | 10 | 15 | 6 | 5 | 1 | 8 | 6 | 130 | Протыкание | Костяной обвал |
| undead_earth_a | Bonequake | Undead | Earth | A | 10 | 15 | 7 | 5 | 1 | 10 | 6 | 140 | Протыкание | Костяной обвал |
| undead_earth_s | Bonequake | Undead | Earth | S | 15 | 15 | 7 | 5 | 1 | 10 | 6 | 150 | Протыкание | Костяной обвал |
| construct_light_d | Prismcore | Construct | Light | D | 10 | 10 | 4 | 4 | 1 | 6 | 6 | 100 | Дробящий удар | Призматический луч |
| construct_light_c | Prismcore | Construct | Light | C | 10 | 15 | 4 | 5 | 1 | 8 | 6 | 120 | Дробящий удар | Призматический луч |
| construct_light_b | Prismcore | Construct | Light | B | 10 | 15 | 5 | 6 | 1 | 8 | 6 | 130 | Дробящий удар | Призматический луч |
| construct_light_a | Prismcore | Construct | Light | A | 10 | 15 | 6 | 6 | 1 | 10 | 6 | 140 | Дробящий удар | Призматический луч |
| construct_light_s | Prismcore | Construct | Light | S | 15 | 15 | 6 | 6 | 1 | 10 | 6 | 150 | Дробящий удар | Призматический луч |
| construct_darkness_d | Nullcore | Construct | Darkness | D | 10 | 10 | 4 | 4 | 1 | 6 | 6 | 100 | Дробящий удар | Импульс пустоты |
| construct_darkness_c | Nullcore | Construct | Darkness | C | 10 | 15 | 4 | 5 | 1 | 8 | 6 | 120 | Дробящий удар | Импульс пустоты |
| construct_darkness_b | Nullcore | Construct | Darkness | B | 10 | 15 | 5 | 6 | 1 | 8 | 6 | 130 | Дробящий удар | Импульс пустоты |
| construct_darkness_a | Nullcore | Construct | Darkness | A | 10 | 15 | 6 | 6 | 1 | 10 | 6 | 140 | Дробящий удар | Импульс пустоты |
| construct_darkness_s | Nullcore | Construct | Darkness | S | 15 | 15 | 6 | 6 | 1 | 10 | 6 | 150 | Дробящий удар | Импульс пустоты |
| construct_water_d | Cryocore | Construct | Water | D | 10 | 10 | 4 | 4 | 1 | 6 | 6 | 100 | Дробящий удар | Криогенный импульс |
| construct_water_c | Cryocore | Construct | Water | C | 10 | 15 | 4 | 5 | 1 | 8 | 6 | 120 | Дробящий удар | Криогенный импульс |
| construct_water_b | Cryocore | Construct | Water | B | 10 | 15 | 5 | 6 | 1 | 8 | 6 | 130 | Дробящий удар | Криогенный импульс |
| construct_water_a | Cryocore | Construct | Water | A | 10 | 15 | 6 | 6 | 1 | 10 | 6 | 140 | Дробящий удар | Криогенный импульс |
| construct_water_s | Cryocore | Construct | Water | S | 15 | 15 | 6 | 6 | 1 | 10 | 6 | 150 | Дробящий удар | Криогенный импульс |
| construct_fire_d | Thermocore | Construct | Fire | D | 10 | 10 | 4 | 4 | 1 | 6 | 6 | 100 | Дробящий удар | Термальный выброс |
| construct_fire_c | Thermocore | Construct | Fire | C | 10 | 15 | 4 | 5 | 1 | 8 | 6 | 120 | Дробящий удар | Термальный выброс |
| construct_fire_b | Thermocore | Construct | Fire | B | 10 | 15 | 5 | 6 | 1 | 8 | 6 | 130 | Дробящий удар | Термальный выброс |
| construct_fire_a | Thermocore | Construct | Fire | A | 10 | 15 | 6 | 6 | 1 | 10 | 6 | 140 | Дробящий удар | Термальный выброс |
| construct_fire_s | Thermocore | Construct | Fire | S | 15 | 15 | 6 | 6 | 1 | 10 | 6 | 150 | Дробящий удар | Термальный выброс |
| construct_nature_d | Biocore | Construct | Nature | D | 10 | 10 | 4 | 4 | 1 | 6 | 6 | 100 | Дробящий удар | Биомагический разряд |
| construct_nature_c | Biocore | Construct | Nature | C | 10 | 15 | 4 | 5 | 1 | 8 | 6 | 120 | Дробящий удар | Биомагический разряд |
| construct_nature_b | Biocore | Construct | Nature | B | 10 | 15 | 5 | 6 | 1 | 8 | 6 | 130 | Дробящий удар | Биомагический разряд |
| construct_nature_a | Biocore | Construct | Nature | A | 10 | 15 | 6 | 6 | 1 | 10 | 6 | 140 | Дробящий удар | Биомагический разряд |
| construct_nature_s | Biocore | Construct | Nature | S | 15 | 15 | 6 | 6 | 1 | 10 | 6 | 150 | Дробящий удар | Биомагический разряд |
| construct_earth_d | Gravelcore | Construct | Earth | D | 10 | 10 | 4 | 4 | 1 | 6 | 6 | 100 | Дробящий удар | Гравийная бомба |
| construct_earth_c | Gravelcore | Construct | Earth | C | 10 | 15 | 4 | 5 | 1 | 8 | 6 | 120 | Дробящий удар | Гравийная бомба |
| construct_earth_b | Gravelcore | Construct | Earth | B | 10 | 15 | 5 | 6 | 1 | 8 | 6 | 130 | Дробящий удар | Гравийная бомба |
| construct_earth_a | Gravelcore | Construct | Earth | A | 10 | 15 | 6 | 6 | 1 | 10 | 6 | 140 | Дробящий удар | Гравийная бомба |
| construct_earth_s | Gravelcore | Construct | Earth | S | 15 | 15 | 6 | 6 | 1 | 10 | 6 | 150 | Дробящий удар | Гравийная бомба |

## Контракт интеграции и открытые вопросы

- Aquand сохранён отдельно: HP 10, MP 10, Initiative 6; его Tier, Value и атаки ещё не утверждены.
- Физический урон = Damage + PhysicalBaseDamage. Магический урон = ceil((Level / 2 × MagicBaseDamage + ItemBonus) × ElementMultiplier); генератор ограничивает результат минимумом 0. Для изученных заклинаний использовать стихию заклинания.
- В боевом модуле ограничить уровень 1–75. Масштабирование глубины отдельно.
- Система поимки, интерфейс каталога, обучение заклинаниям, экипировка и боевой модуль не реализованы данным изменением.
- Бюджет является линейной моделью силы, а не доказательством баланса сражений. Весовые коэффициенты, профили инициативы и PhysicalBaseDamage = 1 выбраны для начального баланса и требуют игровых тестов.
