# Каталог существ — Level 1

Статус: данные генератора; интеграция в боевой модуль ожидает согласования.

Источник: `scripts/creature_generator.py`, commit `ee88bff32fc813454621a45836909dec9d50fdc4`.
Воспроизведение JSON: `python scripts/build_creature_catalog.py`.

## Состав

50 новых активных шаблонов + стартовый Aquand. Полный каталог генератора содержит 270 шаблонов (9 типов × 6 стихий × 5 тиров), включая 220 неактивных. Aquand хранится отдельно и не входит в 270.

| Tier | Активных | Вес генератора |
|---|---:|---:|
| D | 30 | 60% |
| C | 12 | 25% |
| B | 5 | 10% |
| A | 2 | 4% |
| S | 1 | 1% |

Квоты каталога не являются вероятностями появления. Пул активных шаблонов и веса должны обрабатываться отдельно при реализации встреч. Названия семейств, выбор 50 пар и их распределение по тирам — новые данные каталога, а не изменение формул генератора.

## Aquand

Dragon / Water / BABY, Level 1, HP 10, MP 10, Initiative 6. Сохранены утверждённые характеристики. Tier, Damage, базовый урон физической атаки, конкретное стартовое заклинание и его баланс не определены. Не подменять Aquand шаблоном dragon_water_* автоматически.

## Активные 50 существ

| ID | Name | Type | Element | Tier | HP | MP | Physical power | Magic base | MP cost | Physical ability | Magic ability |
|---|---|---|---|---|---:|---:|---:|---:|---:|---|---|
| dragon_light_d | Solwyrm | Dragon | Light | D | 60 | 9 | 11 | 16 | 6 | Удар хвостом | Солнечное дыхание |
| dragon_darkness_d | Noctwyrm | Dragon | Darkness | D | 60 | 9 | 11 | 16 | 6 | Удар хвостом | Дыхание бездны |
| dragon_fire_c | Emberwyrm | Dragon | Fire | C | 65 | 10 | 12 | 18 | 6 | Удар хвостом | Огненное дыхание |
| dragon_nature_d | Thornwyrm | Dragon | Nature | D | 60 | 9 | 11 | 16 | 6 | Удар хвостом | Ядовитое дыхание |
| dragon_earth_d | Granwyrm | Dragon | Earth | D | 60 | 9 | 11 | 16 | 6 | Удар хвостом | Каменное дыхание |
| beast_darkness_c | Duskfang | Beast | Darkness | C | 60 | 9 | 13 | 20 | 6 | Поцарапать | Рык кошмара |
| beast_water_d | Frostpaw | Beast | Water | D | 55 | 8 | 12 | 18 | 6 | Поцарапать | Морозные когти |
| beast_fire_d | Ashfang | Beast | Fire | D | 55 | 8 | 12 | 18 | 6 | Поцарапать | Пламенные когти |
| beast_nature_c | Briarhide | Beast | Nature | C | 60 | 9 | 13 | 20 | 6 | Поцарапать | Терновая ярость |
| beast_earth_d | Stonehoof | Beast | Earth | D | 55 | 8 | 12 | 18 | 6 | Поцарапать | Сейсмический топот |
| insect_light_d | Glowmoth | Insect | Light | D | 45 | 12 | 11 | 16 | 6 | Укус | Световая пыльца |
| insect_darkness_c | Shadefly | Insect | Darkness | C | 50 | 13 | 12 | 18 | 6 | Укус | Рой теней |
| insect_water_d | Crystalwasp | Insect | Water | D | 45 | 12 | 11 | 16 | 6 | Укус | Кристальный яд |
| insect_fire_d | Cinderhornet | Insect | Fire | D | 45 | 12 | 11 | 16 | 6 | Укус | Раскалённое жало |
| insect_nature_c | Acidmantis | Insect | Nature | C | 50 | 13 | 12 | 18 | 6 | Укус | Кислотный плевок |
| bird_light_d | Sunplume | Bird | Light | D | 40 | 11 | 12 | 18 | 6 | Клювок | Солнечное перо |
| bird_darkness_d | Eclipsewing | Bird | Darkness | D | 40 | 11 | 12 | 18 | 6 | Клювок | Крылья затмения |
| bird_water_c | Frostfeather | Bird | Water | C | 45 | 12 | 13 | 20 | 6 | Клювок | Морозное перо |
| bird_fire_d | Flarewing | Bird | Fire | D | 40 | 11 | 12 | 18 | 6 | Клювок | Огненное перо |
| bird_nature_d | Leafwing | Bird | Nature | D | 40 | 11 | 12 | 18 | 6 | Клювок | Листовой вихрь |
| bird_earth_c | Dunefalcon | Bird | Earth | C | 45 | 12 | 13 | 20 | 6 | Клювок | Песчаный шквал |
| demon_light_d | Luxbane | Demon | Light | D | 45 | 10 | 9 | 24 | 6 | Рывок | Кара света |
| demon_darkness_d | Voidfiend | Demon | Darkness | D | 45 | 10 | 9 | 24 | 6 | Рывок | Разлом бездны |
| demon_water_c | Frostfiend | Demon | Water | C | 50 | 11 | 10 | 26 | 6 | Рывок | Холод преисподней |
| demon_fire_d | Hellflare | Demon | Fire | D | 45 | 10 | 9 | 24 | 6 | Рывок | Адское пламя |
| demon_nature_d | Blightfiend | Demon | Nature | D | 45 | 10 | 9 | 24 | 6 | Рывок | Порча чащи |
| demon_earth_b | Riftfiend | Demon | Earth | B | 55 | 12 | 11 | 28 | 6 | Рывок | Разлом земли |
| fish_light_d | Pearlfin | Fish | Light | D | 50 | 12 | 9 | 18 | 6 | Шлепок | Луч глубин |
| fish_darkness_d | Inkfin | Fish | Darkness | D | 50 | 12 | 9 | 18 | 6 | Шлепок | Чернильная бездна |
| fish_water_b | Tidefin | Fish | Water | B | 60 | 14 | 11 | 22 | 6 | Шлепок | Приливная волна |
| fish_fire_d | Boilfin | Fish | Fire | D | 50 | 12 | 9 | 18 | 6 | Шлепок | Кипящий поток |
| fish_nature_d | Venomfin | Fish | Nature | D | 50 | 12 | 9 | 18 | 6 | Шлепок | Ядовитая слизь |
| fish_earth_b | Coralfin | Fish | Earth | B | 60 | 14 | 11 | 22 | 6 | Шлепок | Коралловый шип |
| plant_light_d | Sunbloom | Plant | Light | D | 60 | 11 | 8 | 18 | 6 | Хлыст | Солнечное цветение |
| plant_darkness_d | Nightroot | Plant | Darkness | D | 60 | 11 | 8 | 18 | 6 | Хлыст | Чёрные корни |
| plant_water_b | Frostvine | Plant | Water | B | 70 | 13 | 10 | 22 | 6 | Хлыст | Морозная лоза |
| plant_fire_d | Emberseed | Plant | Fire | D | 60 | 11 | 8 | 18 | 6 | Хлыст | Пылающие семена |
| plant_nature_d | Briarthorn | Plant | Nature | D | 60 | 11 | 8 | 18 | 6 | Хлыст | Шипы чащи |
| plant_earth_b | Rockroot | Plant | Earth | B | 70 | 13 | 10 | 22 | 6 | Хлыст | Каменные корни |
| undead_light_d | Dawnwraith | Undead | Light | D | 55 | 9 | 10 | 20 | 6 | Протыкание | Последний свет |
| undead_darkness_c | Soulshade | Undead | Darkness | C | 60 | 10 | 11 | 22 | 6 | Протыкание | Похищение души |
| undead_water_a | Gravefrost | Undead | Water | A | 70 | 12 | 13 | 26 | 6 | Протыкание | Могильный иней |
| undead_fire_d | Ashwraith | Undead | Fire | D | 55 | 9 | 10 | 20 | 6 | Протыкание | Погребальное пламя |
| undead_nature_c | Rotspore | Undead | Nature | C | 60 | 10 | 11 | 22 | 6 | Протыкание | Споры тления |
| undead_earth_a | Bonequake | Undead | Earth | A | 70 | 12 | 13 | 26 | 6 | Протыкание | Костяной обвал |
| construct_light_d | Prismcore | Construct | Light | D | 60 | 8 | 12 | 16 | 6 | Дробящий удар | Призматический луч |
| construct_water_c | Cryocore | Construct | Water | C | 65 | 9 | 13 | 18 | 6 | Дробящий удар | Криогенный импульс |
| construct_fire_s | Thermocore | Construct | Fire | S | 80 | 12 | 16 | 24 | 6 | Дробящий удар | Термальный выброс |
| construct_nature_d | Biocore | Construct | Nature | D | 60 | 8 | 12 | 16 | 6 | Дробящий удар | Биомагический разряд |
| construct_earth_c | Gravelcore | Construct | Earth | C | 65 | 9 | 13 | 18 | 6 | Дробящий удар | Гравийная бомба |

## Полный каталог — 270 шаблонов

Все строки описывают Level 1 / BABY. Название семейства повторяется у вариантов разных тиров; идентификаторы уникальны. Уникальность начальной магии обеспечена для 54 комбинаций Type × Element, а не для каждого из 270 тиров. Активные записи определяются массивом active_template_ids в JSON.

| ID | Name | Type | Element | Tier | HP | MP | Physical power | Magic base | MP cost | Physical ability | Magic ability |
|---|---|---|---|---|---:|---:|---:|---:|---:|---|---|
| dragon_light_d | Solwyrm | Dragon | Light | D | 60 | 9 | 11 | 16 | 6 | Удар хвостом | Солнечное дыхание |
| dragon_light_c | Solwyrm | Dragon | Light | C | 65 | 10 | 12 | 18 | 6 | Удар хвостом | Солнечное дыхание |
| dragon_light_b | Solwyrm | Dragon | Light | B | 70 | 11 | 13 | 20 | 6 | Удар хвостом | Солнечное дыхание |
| dragon_light_a | Solwyrm | Dragon | Light | A | 75 | 12 | 14 | 22 | 6 | Удар хвостом | Солнечное дыхание |
| dragon_light_s | Solwyrm | Dragon | Light | S | 80 | 13 | 15 | 24 | 6 | Удар хвостом | Солнечное дыхание |
| dragon_darkness_d | Noctwyrm | Dragon | Darkness | D | 60 | 9 | 11 | 16 | 6 | Удар хвостом | Дыхание бездны |
| dragon_darkness_c | Noctwyrm | Dragon | Darkness | C | 65 | 10 | 12 | 18 | 6 | Удар хвостом | Дыхание бездны |
| dragon_darkness_b | Noctwyrm | Dragon | Darkness | B | 70 | 11 | 13 | 20 | 6 | Удар хвостом | Дыхание бездны |
| dragon_darkness_a | Noctwyrm | Dragon | Darkness | A | 75 | 12 | 14 | 22 | 6 | Удар хвостом | Дыхание бездны |
| dragon_darkness_s | Noctwyrm | Dragon | Darkness | S | 80 | 13 | 15 | 24 | 6 | Удар хвостом | Дыхание бездны |
| dragon_water_d | Tidewyrm | Dragon | Water | D | 60 | 9 | 11 | 16 | 6 | Удар хвостом | Ледяное дыхание |
| dragon_water_c | Tidewyrm | Dragon | Water | C | 65 | 10 | 12 | 18 | 6 | Удар хвостом | Ледяное дыхание |
| dragon_water_b | Tidewyrm | Dragon | Water | B | 70 | 11 | 13 | 20 | 6 | Удар хвостом | Ледяное дыхание |
| dragon_water_a | Tidewyrm | Dragon | Water | A | 75 | 12 | 14 | 22 | 6 | Удар хвостом | Ледяное дыхание |
| dragon_water_s | Tidewyrm | Dragon | Water | S | 80 | 13 | 15 | 24 | 6 | Удар хвостом | Ледяное дыхание |
| dragon_fire_d | Emberwyrm | Dragon | Fire | D | 60 | 9 | 11 | 16 | 6 | Удар хвостом | Огненное дыхание |
| dragon_fire_c | Emberwyrm | Dragon | Fire | C | 65 | 10 | 12 | 18 | 6 | Удар хвостом | Огненное дыхание |
| dragon_fire_b | Emberwyrm | Dragon | Fire | B | 70 | 11 | 13 | 20 | 6 | Удар хвостом | Огненное дыхание |
| dragon_fire_a | Emberwyrm | Dragon | Fire | A | 75 | 12 | 14 | 22 | 6 | Удар хвостом | Огненное дыхание |
| dragon_fire_s | Emberwyrm | Dragon | Fire | S | 80 | 13 | 15 | 24 | 6 | Удар хвостом | Огненное дыхание |
| dragon_nature_d | Thornwyrm | Dragon | Nature | D | 60 | 9 | 11 | 16 | 6 | Удар хвостом | Ядовитое дыхание |
| dragon_nature_c | Thornwyrm | Dragon | Nature | C | 65 | 10 | 12 | 18 | 6 | Удар хвостом | Ядовитое дыхание |
| dragon_nature_b | Thornwyrm | Dragon | Nature | B | 70 | 11 | 13 | 20 | 6 | Удар хвостом | Ядовитое дыхание |
| dragon_nature_a | Thornwyrm | Dragon | Nature | A | 75 | 12 | 14 | 22 | 6 | Удар хвостом | Ядовитое дыхание |
| dragon_nature_s | Thornwyrm | Dragon | Nature | S | 80 | 13 | 15 | 24 | 6 | Удар хвостом | Ядовитое дыхание |
| dragon_earth_d | Granwyrm | Dragon | Earth | D | 60 | 9 | 11 | 16 | 6 | Удар хвостом | Каменное дыхание |
| dragon_earth_c | Granwyrm | Dragon | Earth | C | 65 | 10 | 12 | 18 | 6 | Удар хвостом | Каменное дыхание |
| dragon_earth_b | Granwyrm | Dragon | Earth | B | 70 | 11 | 13 | 20 | 6 | Удар хвостом | Каменное дыхание |
| dragon_earth_a | Granwyrm | Dragon | Earth | A | 75 | 12 | 14 | 22 | 6 | Удар хвостом | Каменное дыхание |
| dragon_earth_s | Granwyrm | Dragon | Earth | S | 80 | 13 | 15 | 24 | 6 | Удар хвостом | Каменное дыхание |
| beast_light_d | Dawnclaw | Beast | Light | D | 55 | 8 | 12 | 18 | 6 | Поцарапать | Лучистый рык |
| beast_light_c | Dawnclaw | Beast | Light | C | 60 | 9 | 13 | 20 | 6 | Поцарапать | Лучистый рык |
| beast_light_b | Dawnclaw | Beast | Light | B | 65 | 10 | 14 | 22 | 6 | Поцарапать | Лучистый рык |
| beast_light_a | Dawnclaw | Beast | Light | A | 70 | 11 | 15 | 24 | 6 | Поцарапать | Лучистый рык |
| beast_light_s | Dawnclaw | Beast | Light | S | 75 | 12 | 16 | 26 | 6 | Поцарапать | Лучистый рык |
| beast_darkness_d | Duskfang | Beast | Darkness | D | 55 | 8 | 12 | 18 | 6 | Поцарапать | Рык кошмара |
| beast_darkness_c | Duskfang | Beast | Darkness | C | 60 | 9 | 13 | 20 | 6 | Поцарапать | Рык кошмара |
| beast_darkness_b | Duskfang | Beast | Darkness | B | 65 | 10 | 14 | 22 | 6 | Поцарапать | Рык кошмара |
| beast_darkness_a | Duskfang | Beast | Darkness | A | 70 | 11 | 15 | 24 | 6 | Поцарапать | Рык кошмара |
| beast_darkness_s | Duskfang | Beast | Darkness | S | 75 | 12 | 16 | 26 | 6 | Поцарапать | Рык кошмара |
| beast_water_d | Frostpaw | Beast | Water | D | 55 | 8 | 12 | 18 | 6 | Поцарапать | Морозные когти |
| beast_water_c | Frostpaw | Beast | Water | C | 60 | 9 | 13 | 20 | 6 | Поцарапать | Морозные когти |
| beast_water_b | Frostpaw | Beast | Water | B | 65 | 10 | 14 | 22 | 6 | Поцарапать | Морозные когти |
| beast_water_a | Frostpaw | Beast | Water | A | 70 | 11 | 15 | 24 | 6 | Поцарапать | Морозные когти |
| beast_water_s | Frostpaw | Beast | Water | S | 75 | 12 | 16 | 26 | 6 | Поцарапать | Морозные когти |
| beast_fire_d | Ashfang | Beast | Fire | D | 55 | 8 | 12 | 18 | 6 | Поцарапать | Пламенные когти |
| beast_fire_c | Ashfang | Beast | Fire | C | 60 | 9 | 13 | 20 | 6 | Поцарапать | Пламенные когти |
| beast_fire_b | Ashfang | Beast | Fire | B | 65 | 10 | 14 | 22 | 6 | Поцарапать | Пламенные когти |
| beast_fire_a | Ashfang | Beast | Fire | A | 70 | 11 | 15 | 24 | 6 | Поцарапать | Пламенные когти |
| beast_fire_s | Ashfang | Beast | Fire | S | 75 | 12 | 16 | 26 | 6 | Поцарапать | Пламенные когти |
| beast_nature_d | Briarhide | Beast | Nature | D | 55 | 8 | 12 | 18 | 6 | Поцарапать | Терновая ярость |
| beast_nature_c | Briarhide | Beast | Nature | C | 60 | 9 | 13 | 20 | 6 | Поцарапать | Терновая ярость |
| beast_nature_b | Briarhide | Beast | Nature | B | 65 | 10 | 14 | 22 | 6 | Поцарапать | Терновая ярость |
| beast_nature_a | Briarhide | Beast | Nature | A | 70 | 11 | 15 | 24 | 6 | Поцарапать | Терновая ярость |
| beast_nature_s | Briarhide | Beast | Nature | S | 75 | 12 | 16 | 26 | 6 | Поцарапать | Терновая ярость |
| beast_earth_d | Stonehoof | Beast | Earth | D | 55 | 8 | 12 | 18 | 6 | Поцарапать | Сейсмический топот |
| beast_earth_c | Stonehoof | Beast | Earth | C | 60 | 9 | 13 | 20 | 6 | Поцарапать | Сейсмический топот |
| beast_earth_b | Stonehoof | Beast | Earth | B | 65 | 10 | 14 | 22 | 6 | Поцарапать | Сейсмический топот |
| beast_earth_a | Stonehoof | Beast | Earth | A | 70 | 11 | 15 | 24 | 6 | Поцарапать | Сейсмический топот |
| beast_earth_s | Stonehoof | Beast | Earth | S | 75 | 12 | 16 | 26 | 6 | Поцарапать | Сейсмический топот |
| insect_light_d | Glowmoth | Insect | Light | D | 45 | 12 | 11 | 16 | 6 | Укус | Световая пыльца |
| insect_light_c | Glowmoth | Insect | Light | C | 50 | 13 | 12 | 18 | 6 | Укус | Световая пыльца |
| insect_light_b | Glowmoth | Insect | Light | B | 55 | 14 | 13 | 20 | 6 | Укус | Световая пыльца |
| insect_light_a | Glowmoth | Insect | Light | A | 60 | 15 | 14 | 22 | 6 | Укус | Световая пыльца |
| insect_light_s | Glowmoth | Insect | Light | S | 65 | 16 | 15 | 24 | 6 | Укус | Световая пыльца |
| insect_darkness_d | Shadefly | Insect | Darkness | D | 45 | 12 | 11 | 16 | 6 | Укус | Рой теней |
| insect_darkness_c | Shadefly | Insect | Darkness | C | 50 | 13 | 12 | 18 | 6 | Укус | Рой теней |
| insect_darkness_b | Shadefly | Insect | Darkness | B | 55 | 14 | 13 | 20 | 6 | Укус | Рой теней |
| insect_darkness_a | Shadefly | Insect | Darkness | A | 60 | 15 | 14 | 22 | 6 | Укус | Рой теней |
| insect_darkness_s | Shadefly | Insect | Darkness | S | 65 | 16 | 15 | 24 | 6 | Укус | Рой теней |
| insect_water_d | Crystalwasp | Insect | Water | D | 45 | 12 | 11 | 16 | 6 | Укус | Кристальный яд |
| insect_water_c | Crystalwasp | Insect | Water | C | 50 | 13 | 12 | 18 | 6 | Укус | Кристальный яд |
| insect_water_b | Crystalwasp | Insect | Water | B | 55 | 14 | 13 | 20 | 6 | Укус | Кристальный яд |
| insect_water_a | Crystalwasp | Insect | Water | A | 60 | 15 | 14 | 22 | 6 | Укус | Кристальный яд |
| insect_water_s | Crystalwasp | Insect | Water | S | 65 | 16 | 15 | 24 | 6 | Укус | Кристальный яд |
| insect_fire_d | Cinderhornet | Insect | Fire | D | 45 | 12 | 11 | 16 | 6 | Укус | Раскалённое жало |
| insect_fire_c | Cinderhornet | Insect | Fire | C | 50 | 13 | 12 | 18 | 6 | Укус | Раскалённое жало |
| insect_fire_b | Cinderhornet | Insect | Fire | B | 55 | 14 | 13 | 20 | 6 | Укус | Раскалённое жало |
| insect_fire_a | Cinderhornet | Insect | Fire | A | 60 | 15 | 14 | 22 | 6 | Укус | Раскалённое жало |
| insect_fire_s | Cinderhornet | Insect | Fire | S | 65 | 16 | 15 | 24 | 6 | Укус | Раскалённое жало |
| insect_nature_d | Acidmantis | Insect | Nature | D | 45 | 12 | 11 | 16 | 6 | Укус | Кислотный плевок |
| insect_nature_c | Acidmantis | Insect | Nature | C | 50 | 13 | 12 | 18 | 6 | Укус | Кислотный плевок |
| insect_nature_b | Acidmantis | Insect | Nature | B | 55 | 14 | 13 | 20 | 6 | Укус | Кислотный плевок |
| insect_nature_a | Acidmantis | Insect | Nature | A | 60 | 15 | 14 | 22 | 6 | Укус | Кислотный плевок |
| insect_nature_s | Acidmantis | Insect | Nature | S | 65 | 16 | 15 | 24 | 6 | Укус | Кислотный плевок |
| insect_earth_d | Obsidianbeetle | Insect | Earth | D | 45 | 12 | 11 | 16 | 6 | Укус | Обсидиановое жало |
| insect_earth_c | Obsidianbeetle | Insect | Earth | C | 50 | 13 | 12 | 18 | 6 | Укус | Обсидиановое жало |
| insect_earth_b | Obsidianbeetle | Insect | Earth | B | 55 | 14 | 13 | 20 | 6 | Укус | Обсидиановое жало |
| insect_earth_a | Obsidianbeetle | Insect | Earth | A | 60 | 15 | 14 | 22 | 6 | Укус | Обсидиановое жало |
| insect_earth_s | Obsidianbeetle | Insect | Earth | S | 65 | 16 | 15 | 24 | 6 | Укус | Обсидиановое жало |
| bird_light_d | Sunplume | Bird | Light | D | 40 | 11 | 12 | 18 | 6 | Клювок | Солнечное перо |
| bird_light_c | Sunplume | Bird | Light | C | 45 | 12 | 13 | 20 | 6 | Клювок | Солнечное перо |
| bird_light_b | Sunplume | Bird | Light | B | 50 | 13 | 14 | 22 | 6 | Клювок | Солнечное перо |
| bird_light_a | Sunplume | Bird | Light | A | 55 | 14 | 15 | 24 | 6 | Клювок | Солнечное перо |
| bird_light_s | Sunplume | Bird | Light | S | 60 | 15 | 16 | 26 | 6 | Клювок | Солнечное перо |
| bird_darkness_d | Eclipsewing | Bird | Darkness | D | 40 | 11 | 12 | 18 | 6 | Клювок | Крылья затмения |
| bird_darkness_c | Eclipsewing | Bird | Darkness | C | 45 | 12 | 13 | 20 | 6 | Клювок | Крылья затмения |
| bird_darkness_b | Eclipsewing | Bird | Darkness | B | 50 | 13 | 14 | 22 | 6 | Клювок | Крылья затмения |
| bird_darkness_a | Eclipsewing | Bird | Darkness | A | 55 | 14 | 15 | 24 | 6 | Клювок | Крылья затмения |
| bird_darkness_s | Eclipsewing | Bird | Darkness | S | 60 | 15 | 16 | 26 | 6 | Клювок | Крылья затмения |
| bird_water_d | Frostfeather | Bird | Water | D | 40 | 11 | 12 | 18 | 6 | Клювок | Морозное перо |
| bird_water_c | Frostfeather | Bird | Water | C | 45 | 12 | 13 | 20 | 6 | Клювок | Морозное перо |
| bird_water_b | Frostfeather | Bird | Water | B | 50 | 13 | 14 | 22 | 6 | Клювок | Морозное перо |
| bird_water_a | Frostfeather | Bird | Water | A | 55 | 14 | 15 | 24 | 6 | Клювок | Морозное перо |
| bird_water_s | Frostfeather | Bird | Water | S | 60 | 15 | 16 | 26 | 6 | Клювок | Морозное перо |
| bird_fire_d | Flarewing | Bird | Fire | D | 40 | 11 | 12 | 18 | 6 | Клювок | Огненное перо |
| bird_fire_c | Flarewing | Bird | Fire | C | 45 | 12 | 13 | 20 | 6 | Клювок | Огненное перо |
| bird_fire_b | Flarewing | Bird | Fire | B | 50 | 13 | 14 | 22 | 6 | Клювок | Огненное перо |
| bird_fire_a | Flarewing | Bird | Fire | A | 55 | 14 | 15 | 24 | 6 | Клювок | Огненное перо |
| bird_fire_s | Flarewing | Bird | Fire | S | 60 | 15 | 16 | 26 | 6 | Клювок | Огненное перо |
| bird_nature_d | Leafwing | Bird | Nature | D | 40 | 11 | 12 | 18 | 6 | Клювок | Листовой вихрь |
| bird_nature_c | Leafwing | Bird | Nature | C | 45 | 12 | 13 | 20 | 6 | Клювок | Листовой вихрь |
| bird_nature_b | Leafwing | Bird | Nature | B | 50 | 13 | 14 | 22 | 6 | Клювок | Листовой вихрь |
| bird_nature_a | Leafwing | Bird | Nature | A | 55 | 14 | 15 | 24 | 6 | Клювок | Листовой вихрь |
| bird_nature_s | Leafwing | Bird | Nature | S | 60 | 15 | 16 | 26 | 6 | Клювок | Листовой вихрь |
| bird_earth_d | Dunefalcon | Bird | Earth | D | 40 | 11 | 12 | 18 | 6 | Клювок | Песчаный шквал |
| bird_earth_c | Dunefalcon | Bird | Earth | C | 45 | 12 | 13 | 20 | 6 | Клювок | Песчаный шквал |
| bird_earth_b | Dunefalcon | Bird | Earth | B | 50 | 13 | 14 | 22 | 6 | Клювок | Песчаный шквал |
| bird_earth_a | Dunefalcon | Bird | Earth | A | 55 | 14 | 15 | 24 | 6 | Клювок | Песчаный шквал |
| bird_earth_s | Dunefalcon | Bird | Earth | S | 60 | 15 | 16 | 26 | 6 | Клювок | Песчаный шквал |
| demon_light_d | Luxbane | Demon | Light | D | 45 | 10 | 9 | 24 | 6 | Рывок | Кара света |
| demon_light_c | Luxbane | Demon | Light | C | 50 | 11 | 10 | 26 | 6 | Рывок | Кара света |
| demon_light_b | Luxbane | Demon | Light | B | 55 | 12 | 11 | 28 | 6 | Рывок | Кара света |
| demon_light_a | Luxbane | Demon | Light | A | 60 | 13 | 12 | 30 | 6 | Рывок | Кара света |
| demon_light_s | Luxbane | Demon | Light | S | 65 | 14 | 13 | 32 | 6 | Рывок | Кара света |
| demon_darkness_d | Voidfiend | Demon | Darkness | D | 45 | 10 | 9 | 24 | 6 | Рывок | Разлом бездны |
| demon_darkness_c | Voidfiend | Demon | Darkness | C | 50 | 11 | 10 | 26 | 6 | Рывок | Разлом бездны |
| demon_darkness_b | Voidfiend | Demon | Darkness | B | 55 | 12 | 11 | 28 | 6 | Рывок | Разлом бездны |
| demon_darkness_a | Voidfiend | Demon | Darkness | A | 60 | 13 | 12 | 30 | 6 | Рывок | Разлом бездны |
| demon_darkness_s | Voidfiend | Demon | Darkness | S | 65 | 14 | 13 | 32 | 6 | Рывок | Разлом бездны |
| demon_water_d | Frostfiend | Demon | Water | D | 45 | 10 | 9 | 24 | 6 | Рывок | Холод преисподней |
| demon_water_c | Frostfiend | Demon | Water | C | 50 | 11 | 10 | 26 | 6 | Рывок | Холод преисподней |
| demon_water_b | Frostfiend | Demon | Water | B | 55 | 12 | 11 | 28 | 6 | Рывок | Холод преисподней |
| demon_water_a | Frostfiend | Demon | Water | A | 60 | 13 | 12 | 30 | 6 | Рывок | Холод преисподней |
| demon_water_s | Frostfiend | Demon | Water | S | 65 | 14 | 13 | 32 | 6 | Рывок | Холод преисподней |
| demon_fire_d | Hellflare | Demon | Fire | D | 45 | 10 | 9 | 24 | 6 | Рывок | Адское пламя |
| demon_fire_c | Hellflare | Demon | Fire | C | 50 | 11 | 10 | 26 | 6 | Рывок | Адское пламя |
| demon_fire_b | Hellflare | Demon | Fire | B | 55 | 12 | 11 | 28 | 6 | Рывок | Адское пламя |
| demon_fire_a | Hellflare | Demon | Fire | A | 60 | 13 | 12 | 30 | 6 | Рывок | Адское пламя |
| demon_fire_s | Hellflare | Demon | Fire | S | 65 | 14 | 13 | 32 | 6 | Рывок | Адское пламя |
| demon_nature_d | Blightfiend | Demon | Nature | D | 45 | 10 | 9 | 24 | 6 | Рывок | Порча чащи |
| demon_nature_c | Blightfiend | Demon | Nature | C | 50 | 11 | 10 | 26 | 6 | Рывок | Порча чащи |
| demon_nature_b | Blightfiend | Demon | Nature | B | 55 | 12 | 11 | 28 | 6 | Рывок | Порча чащи |
| demon_nature_a | Blightfiend | Demon | Nature | A | 60 | 13 | 12 | 30 | 6 | Рывок | Порча чащи |
| demon_nature_s | Blightfiend | Demon | Nature | S | 65 | 14 | 13 | 32 | 6 | Рывок | Порча чащи |
| demon_earth_d | Riftfiend | Demon | Earth | D | 45 | 10 | 9 | 24 | 6 | Рывок | Разлом земли |
| demon_earth_c | Riftfiend | Demon | Earth | C | 50 | 11 | 10 | 26 | 6 | Рывок | Разлом земли |
| demon_earth_b | Riftfiend | Demon | Earth | B | 55 | 12 | 11 | 28 | 6 | Рывок | Разлом земли |
| demon_earth_a | Riftfiend | Demon | Earth | A | 60 | 13 | 12 | 30 | 6 | Рывок | Разлом земли |
| demon_earth_s | Riftfiend | Demon | Earth | S | 65 | 14 | 13 | 32 | 6 | Рывок | Разлом земли |
| fish_light_d | Pearlfin | Fish | Light | D | 50 | 12 | 9 | 18 | 6 | Шлепок | Луч глубин |
| fish_light_c | Pearlfin | Fish | Light | C | 55 | 13 | 10 | 20 | 6 | Шлепок | Луч глубин |
| fish_light_b | Pearlfin | Fish | Light | B | 60 | 14 | 11 | 22 | 6 | Шлепок | Луч глубин |
| fish_light_a | Pearlfin | Fish | Light | A | 65 | 15 | 12 | 24 | 6 | Шлепок | Луч глубин |
| fish_light_s | Pearlfin | Fish | Light | S | 70 | 16 | 13 | 26 | 6 | Шлепок | Луч глубин |
| fish_darkness_d | Inkfin | Fish | Darkness | D | 50 | 12 | 9 | 18 | 6 | Шлепок | Чернильная бездна |
| fish_darkness_c | Inkfin | Fish | Darkness | C | 55 | 13 | 10 | 20 | 6 | Шлепок | Чернильная бездна |
| fish_darkness_b | Inkfin | Fish | Darkness | B | 60 | 14 | 11 | 22 | 6 | Шлепок | Чернильная бездна |
| fish_darkness_a | Inkfin | Fish | Darkness | A | 65 | 15 | 12 | 24 | 6 | Шлепок | Чернильная бездна |
| fish_darkness_s | Inkfin | Fish | Darkness | S | 70 | 16 | 13 | 26 | 6 | Шлепок | Чернильная бездна |
| fish_water_d | Tidefin | Fish | Water | D | 50 | 12 | 9 | 18 | 6 | Шлепок | Приливная волна |
| fish_water_c | Tidefin | Fish | Water | C | 55 | 13 | 10 | 20 | 6 | Шлепок | Приливная волна |
| fish_water_b | Tidefin | Fish | Water | B | 60 | 14 | 11 | 22 | 6 | Шлепок | Приливная волна |
| fish_water_a | Tidefin | Fish | Water | A | 65 | 15 | 12 | 24 | 6 | Шлепок | Приливная волна |
| fish_water_s | Tidefin | Fish | Water | S | 70 | 16 | 13 | 26 | 6 | Шлепок | Приливная волна |
| fish_fire_d | Boilfin | Fish | Fire | D | 50 | 12 | 9 | 18 | 6 | Шлепок | Кипящий поток |
| fish_fire_c | Boilfin | Fish | Fire | C | 55 | 13 | 10 | 20 | 6 | Шлепок | Кипящий поток |
| fish_fire_b | Boilfin | Fish | Fire | B | 60 | 14 | 11 | 22 | 6 | Шлепок | Кипящий поток |
| fish_fire_a | Boilfin | Fish | Fire | A | 65 | 15 | 12 | 24 | 6 | Шлепок | Кипящий поток |
| fish_fire_s | Boilfin | Fish | Fire | S | 70 | 16 | 13 | 26 | 6 | Шлепок | Кипящий поток |
| fish_nature_d | Venomfin | Fish | Nature | D | 50 | 12 | 9 | 18 | 6 | Шлепок | Ядовитая слизь |
| fish_nature_c | Venomfin | Fish | Nature | C | 55 | 13 | 10 | 20 | 6 | Шлепок | Ядовитая слизь |
| fish_nature_b | Venomfin | Fish | Nature | B | 60 | 14 | 11 | 22 | 6 | Шлепок | Ядовитая слизь |
| fish_nature_a | Venomfin | Fish | Nature | A | 65 | 15 | 12 | 24 | 6 | Шлепок | Ядовитая слизь |
| fish_nature_s | Venomfin | Fish | Nature | S | 70 | 16 | 13 | 26 | 6 | Шлепок | Ядовитая слизь |
| fish_earth_d | Coralfin | Fish | Earth | D | 50 | 12 | 9 | 18 | 6 | Шлепок | Коралловый шип |
| fish_earth_c | Coralfin | Fish | Earth | C | 55 | 13 | 10 | 20 | 6 | Шлепок | Коралловый шип |
| fish_earth_b | Coralfin | Fish | Earth | B | 60 | 14 | 11 | 22 | 6 | Шлепок | Коралловый шип |
| fish_earth_a | Coralfin | Fish | Earth | A | 65 | 15 | 12 | 24 | 6 | Шлепок | Коралловый шип |
| fish_earth_s | Coralfin | Fish | Earth | S | 70 | 16 | 13 | 26 | 6 | Шлепок | Коралловый шип |
| plant_light_d | Sunbloom | Plant | Light | D | 60 | 11 | 8 | 18 | 6 | Хлыст | Солнечное цветение |
| plant_light_c | Sunbloom | Plant | Light | C | 65 | 12 | 9 | 20 | 6 | Хлыст | Солнечное цветение |
| plant_light_b | Sunbloom | Plant | Light | B | 70 | 13 | 10 | 22 | 6 | Хлыст | Солнечное цветение |
| plant_light_a | Sunbloom | Plant | Light | A | 75 | 14 | 11 | 24 | 6 | Хлыст | Солнечное цветение |
| plant_light_s | Sunbloom | Plant | Light | S | 80 | 15 | 12 | 26 | 6 | Хлыст | Солнечное цветение |
| plant_darkness_d | Nightroot | Plant | Darkness | D | 60 | 11 | 8 | 18 | 6 | Хлыст | Чёрные корни |
| plant_darkness_c | Nightroot | Plant | Darkness | C | 65 | 12 | 9 | 20 | 6 | Хлыст | Чёрные корни |
| plant_darkness_b | Nightroot | Plant | Darkness | B | 70 | 13 | 10 | 22 | 6 | Хлыст | Чёрные корни |
| plant_darkness_a | Nightroot | Plant | Darkness | A | 75 | 14 | 11 | 24 | 6 | Хлыст | Чёрные корни |
| plant_darkness_s | Nightroot | Plant | Darkness | S | 80 | 15 | 12 | 26 | 6 | Хлыст | Чёрные корни |
| plant_water_d | Frostvine | Plant | Water | D | 60 | 11 | 8 | 18 | 6 | Хлыст | Морозная лоза |
| plant_water_c | Frostvine | Plant | Water | C | 65 | 12 | 9 | 20 | 6 | Хлыст | Морозная лоза |
| plant_water_b | Frostvine | Plant | Water | B | 70 | 13 | 10 | 22 | 6 | Хлыст | Морозная лоза |
| plant_water_a | Frostvine | Plant | Water | A | 75 | 14 | 11 | 24 | 6 | Хлыст | Морозная лоза |
| plant_water_s | Frostvine | Plant | Water | S | 80 | 15 | 12 | 26 | 6 | Хлыст | Морозная лоза |
| plant_fire_d | Emberseed | Plant | Fire | D | 60 | 11 | 8 | 18 | 6 | Хлыст | Пылающие семена |
| plant_fire_c | Emberseed | Plant | Fire | C | 65 | 12 | 9 | 20 | 6 | Хлыст | Пылающие семена |
| plant_fire_b | Emberseed | Plant | Fire | B | 70 | 13 | 10 | 22 | 6 | Хлыст | Пылающие семена |
| plant_fire_a | Emberseed | Plant | Fire | A | 75 | 14 | 11 | 24 | 6 | Хлыст | Пылающие семена |
| plant_fire_s | Emberseed | Plant | Fire | S | 80 | 15 | 12 | 26 | 6 | Хлыст | Пылающие семена |
| plant_nature_d | Briarthorn | Plant | Nature | D | 60 | 11 | 8 | 18 | 6 | Хлыст | Шипы чащи |
| plant_nature_c | Briarthorn | Plant | Nature | C | 65 | 12 | 9 | 20 | 6 | Хлыст | Шипы чащи |
| plant_nature_b | Briarthorn | Plant | Nature | B | 70 | 13 | 10 | 22 | 6 | Хлыст | Шипы чащи |
| plant_nature_a | Briarthorn | Plant | Nature | A | 75 | 14 | 11 | 24 | 6 | Хлыст | Шипы чащи |
| plant_nature_s | Briarthorn | Plant | Nature | S | 80 | 15 | 12 | 26 | 6 | Хлыст | Шипы чащи |
| plant_earth_d | Rockroot | Plant | Earth | D | 60 | 11 | 8 | 18 | 6 | Хлыст | Каменные корни |
| plant_earth_c | Rockroot | Plant | Earth | C | 65 | 12 | 9 | 20 | 6 | Хлыст | Каменные корни |
| plant_earth_b | Rockroot | Plant | Earth | B | 70 | 13 | 10 | 22 | 6 | Хлыст | Каменные корни |
| plant_earth_a | Rockroot | Plant | Earth | A | 75 | 14 | 11 | 24 | 6 | Хлыст | Каменные корни |
| plant_earth_s | Rockroot | Plant | Earth | S | 80 | 15 | 12 | 26 | 6 | Хлыст | Каменные корни |
| undead_light_d | Dawnwraith | Undead | Light | D | 55 | 9 | 10 | 20 | 6 | Протыкание | Последний свет |
| undead_light_c | Dawnwraith | Undead | Light | C | 60 | 10 | 11 | 22 | 6 | Протыкание | Последний свет |
| undead_light_b | Dawnwraith | Undead | Light | B | 65 | 11 | 12 | 24 | 6 | Протыкание | Последний свет |
| undead_light_a | Dawnwraith | Undead | Light | A | 70 | 12 | 13 | 26 | 6 | Протыкание | Последний свет |
| undead_light_s | Dawnwraith | Undead | Light | S | 75 | 13 | 14 | 28 | 6 | Протыкание | Последний свет |
| undead_darkness_d | Soulshade | Undead | Darkness | D | 55 | 9 | 10 | 20 | 6 | Протыкание | Похищение души |
| undead_darkness_c | Soulshade | Undead | Darkness | C | 60 | 10 | 11 | 22 | 6 | Протыкание | Похищение души |
| undead_darkness_b | Soulshade | Undead | Darkness | B | 65 | 11 | 12 | 24 | 6 | Протыкание | Похищение души |
| undead_darkness_a | Soulshade | Undead | Darkness | A | 70 | 12 | 13 | 26 | 6 | Протыкание | Похищение души |
| undead_darkness_s | Soulshade | Undead | Darkness | S | 75 | 13 | 14 | 28 | 6 | Протыкание | Похищение души |
| undead_water_d | Gravefrost | Undead | Water | D | 55 | 9 | 10 | 20 | 6 | Протыкание | Могильный иней |
| undead_water_c | Gravefrost | Undead | Water | C | 60 | 10 | 11 | 22 | 6 | Протыкание | Могильный иней |
| undead_water_b | Gravefrost | Undead | Water | B | 65 | 11 | 12 | 24 | 6 | Протыкание | Могильный иней |
| undead_water_a | Gravefrost | Undead | Water | A | 70 | 12 | 13 | 26 | 6 | Протыкание | Могильный иней |
| undead_water_s | Gravefrost | Undead | Water | S | 75 | 13 | 14 | 28 | 6 | Протыкание | Могильный иней |
| undead_fire_d | Ashwraith | Undead | Fire | D | 55 | 9 | 10 | 20 | 6 | Протыкание | Погребальное пламя |
| undead_fire_c | Ashwraith | Undead | Fire | C | 60 | 10 | 11 | 22 | 6 | Протыкание | Погребальное пламя |
| undead_fire_b | Ashwraith | Undead | Fire | B | 65 | 11 | 12 | 24 | 6 | Протыкание | Погребальное пламя |
| undead_fire_a | Ashwraith | Undead | Fire | A | 70 | 12 | 13 | 26 | 6 | Протыкание | Погребальное пламя |
| undead_fire_s | Ashwraith | Undead | Fire | S | 75 | 13 | 14 | 28 | 6 | Протыкание | Погребальное пламя |
| undead_nature_d | Rotspore | Undead | Nature | D | 55 | 9 | 10 | 20 | 6 | Протыкание | Споры тления |
| undead_nature_c | Rotspore | Undead | Nature | C | 60 | 10 | 11 | 22 | 6 | Протыкание | Споры тления |
| undead_nature_b | Rotspore | Undead | Nature | B | 65 | 11 | 12 | 24 | 6 | Протыкание | Споры тления |
| undead_nature_a | Rotspore | Undead | Nature | A | 70 | 12 | 13 | 26 | 6 | Протыкание | Споры тления |
| undead_nature_s | Rotspore | Undead | Nature | S | 75 | 13 | 14 | 28 | 6 | Протыкание | Споры тления |
| undead_earth_d | Bonequake | Undead | Earth | D | 55 | 9 | 10 | 20 | 6 | Протыкание | Костяной обвал |
| undead_earth_c | Bonequake | Undead | Earth | C | 60 | 10 | 11 | 22 | 6 | Протыкание | Костяной обвал |
| undead_earth_b | Bonequake | Undead | Earth | B | 65 | 11 | 12 | 24 | 6 | Протыкание | Костяной обвал |
| undead_earth_a | Bonequake | Undead | Earth | A | 70 | 12 | 13 | 26 | 6 | Протыкание | Костяной обвал |
| undead_earth_s | Bonequake | Undead | Earth | S | 75 | 13 | 14 | 28 | 6 | Протыкание | Костяной обвал |
| construct_light_d | Prismcore | Construct | Light | D | 60 | 8 | 12 | 16 | 6 | Дробящий удар | Призматический луч |
| construct_light_c | Prismcore | Construct | Light | C | 65 | 9 | 13 | 18 | 6 | Дробящий удар | Призматический луч |
| construct_light_b | Prismcore | Construct | Light | B | 70 | 10 | 14 | 20 | 6 | Дробящий удар | Призматический луч |
| construct_light_a | Prismcore | Construct | Light | A | 75 | 11 | 15 | 22 | 6 | Дробящий удар | Призматический луч |
| construct_light_s | Prismcore | Construct | Light | S | 80 | 12 | 16 | 24 | 6 | Дробящий удар | Призматический луч |
| construct_darkness_d | Nullcore | Construct | Darkness | D | 60 | 8 | 12 | 16 | 6 | Дробящий удар | Импульс пустоты |
| construct_darkness_c | Nullcore | Construct | Darkness | C | 65 | 9 | 13 | 18 | 6 | Дробящий удар | Импульс пустоты |
| construct_darkness_b | Nullcore | Construct | Darkness | B | 70 | 10 | 14 | 20 | 6 | Дробящий удар | Импульс пустоты |
| construct_darkness_a | Nullcore | Construct | Darkness | A | 75 | 11 | 15 | 22 | 6 | Дробящий удар | Импульс пустоты |
| construct_darkness_s | Nullcore | Construct | Darkness | S | 80 | 12 | 16 | 24 | 6 | Дробящий удар | Импульс пустоты |
| construct_water_d | Cryocore | Construct | Water | D | 60 | 8 | 12 | 16 | 6 | Дробящий удар | Криогенный импульс |
| construct_water_c | Cryocore | Construct | Water | C | 65 | 9 | 13 | 18 | 6 | Дробящий удар | Криогенный импульс |
| construct_water_b | Cryocore | Construct | Water | B | 70 | 10 | 14 | 20 | 6 | Дробящий удар | Криогенный импульс |
| construct_water_a | Cryocore | Construct | Water | A | 75 | 11 | 15 | 22 | 6 | Дробящий удар | Криогенный импульс |
| construct_water_s | Cryocore | Construct | Water | S | 80 | 12 | 16 | 24 | 6 | Дробящий удар | Криогенный импульс |
| construct_fire_d | Thermocore | Construct | Fire | D | 60 | 8 | 12 | 16 | 6 | Дробящий удар | Термальный выброс |
| construct_fire_c | Thermocore | Construct | Fire | C | 65 | 9 | 13 | 18 | 6 | Дробящий удар | Термальный выброс |
| construct_fire_b | Thermocore | Construct | Fire | B | 70 | 10 | 14 | 20 | 6 | Дробящий удар | Термальный выброс |
| construct_fire_a | Thermocore | Construct | Fire | A | 75 | 11 | 15 | 22 | 6 | Дробящий удар | Термальный выброс |
| construct_fire_s | Thermocore | Construct | Fire | S | 80 | 12 | 16 | 24 | 6 | Дробящий удар | Термальный выброс |
| construct_nature_d | Biocore | Construct | Nature | D | 60 | 8 | 12 | 16 | 6 | Дробящий удар | Биомагический разряд |
| construct_nature_c | Biocore | Construct | Nature | C | 65 | 9 | 13 | 18 | 6 | Дробящий удар | Биомагический разряд |
| construct_nature_b | Biocore | Construct | Nature | B | 70 | 10 | 14 | 20 | 6 | Дробящий удар | Биомагический разряд |
| construct_nature_a | Biocore | Construct | Nature | A | 75 | 11 | 15 | 22 | 6 | Дробящий удар | Биомагический разряд |
| construct_nature_s | Biocore | Construct | Nature | S | 80 | 12 | 16 | 24 | 6 | Дробящий удар | Биомагический разряд |
| construct_earth_d | Gravelcore | Construct | Earth | D | 60 | 8 | 12 | 16 | 6 | Дробящий удар | Гравийная бомба |
| construct_earth_c | Gravelcore | Construct | Earth | C | 65 | 9 | 13 | 18 | 6 | Дробящий удар | Гравийная бомба |
| construct_earth_b | Gravelcore | Construct | Earth | B | 70 | 10 | 14 | 20 | 6 | Дробящий удар | Гравийная бомба |
| construct_earth_a | Gravelcore | Construct | Earth | A | 75 | 11 | 15 | 22 | 6 | Дробящий удар | Гравийная бомба |
| construct_earth_s | Gravelcore | Construct | Earth | S | 80 | 12 | 16 | 24 | 6 | Дробящий удар | Гравийная бомба |

## Контракт интеграции и открытые вопросы

- Генератор возвращает max_hp = 5 × hp_stat (40–80 на первом уровне), а не исходные HP около 10. У Aquand HP = 10. Требуется отдельное согласование баланса.
- Генератор не задаёт Initiative и базовый урон физической способности. physical_power — отдельная исходная характеристика; не утверждать её автоматическое соответствие Damage без согласования.
- Магический урон: ceil((Level / 2 × BaseDamage + ItemBonus) × ElementMultiplier). В генераторе дополнительно ограничивается минимумом 0. На первом уровне стоимость каждого заклинания 6 MP. Реальный боевой модуль должен использовать стихию заклинания, а не обязательно стихию атакующего.
- Генератор допускает уровни выше 75; при интеграции в игру ограничить уровень юнита диапазоном 1–75. Масштабирование глубины — отдельно.
- Новые способности на уровнях 25, 50, 75, поимка, алгоритм выбора противников, экипировка и боевой интерфейс не реализованы этим изменением.
- Каталог является данными шаблонов, а не списком уникальных экземпляров юнитов. Не добавлять все шаблоны в команду игрока.
