-- Nettoyage effectué le 22 décembre 2026 ; 9 lignes concernées.
-- Réexécutable : conserve la première occurrence de chaque note exacte ainsi que son ordre.
WITH dedup AS (
  SELECT p.id, ARRAY(
    SELECT u.note FROM unnest(p.notes) WITH ORDINALITY AS u(note, pos)
    GROUP BY u.note ORDER BY min(u.pos)
  ) AS new_notes
  FROM public.perfumes p
  WHERE p.id IN (9,91,155,206,290,350,430,474,485)
)
UPDATE public.perfumes p SET notes = d.new_notes FROM dedup d
WHERE p.id = d.id AND p.notes IS DISTINCT FROM d.new_notes;
