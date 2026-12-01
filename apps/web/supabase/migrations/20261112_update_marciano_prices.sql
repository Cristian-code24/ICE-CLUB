begin;

update public.products
set price = case
  when id = 'lucuma' then 2.00::numeric
  when id = 'fresa' then 1.50::numeric
  when id = 'mango' then 2.00::numeric
  when id = 'maracuya' then 1.50::numeric
  when id = 'coco' then 2.00::numeric
  else price
end
where id in ('lucuma', 'fresa', 'mango', 'maracuya', 'coco');

commit;
