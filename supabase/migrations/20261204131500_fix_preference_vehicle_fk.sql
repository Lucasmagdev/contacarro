-- Mantém tenant_id ao limpar a preferência de um veículo removido.

alter table public.user_preferences
  drop constraint user_preferences_vehicle_fk;

alter table public.user_preferences
  add constraint user_preferences_vehicle_fk
  foreign key (tenant_id, active_vehicle_id)
  references public.vehicles (tenant_id, id)
  on delete set null (active_vehicle_id);
