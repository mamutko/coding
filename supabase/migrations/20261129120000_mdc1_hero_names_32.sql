-- Dungeon crawler (martin/dungeon-crawler-01, v183): hero names may be up to 32 characters (the game's NAME_MAX, raised
-- from 20 in v178 so the testers' hero name "Brunn The 85th von Halfstadt" fits). The original check constraints
-- (char_length(name) between 1 and 20) refused longer names, so such a rename was never saved on the server.
alter table public.mdc1_heroes drop constraint if exists mdc1_heroes_name_check;
alter table public.mdc1_heroes add constraint mdc1_heroes_name_check check (char_length(name) between 1 and 32);
alter table public.mdc1_pin_heroes drop constraint if exists mdc1_pin_heroes_name_check;
alter table public.mdc1_pin_heroes add constraint mdc1_pin_heroes_name_check check (char_length(name) between 1 and 32);
