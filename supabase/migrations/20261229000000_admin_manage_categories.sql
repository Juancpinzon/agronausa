-- categories tenía RLS activo y solo la policy de lectura pública: los cambios
-- del panel admin afectaban 0 filas sin devolver error.
drop policy if exists "Admins manage categories" on public.categories;
create policy "Admins manage categories" on public.categories
  for all using (public.is_admin()) with check (public.is_admin());
