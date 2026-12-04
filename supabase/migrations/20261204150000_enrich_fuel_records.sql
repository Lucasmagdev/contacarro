-- Enriquece abastecimentos sem afetar registros existentes ou clientes antigos.
-- Rollback seguro enquanto os novos campos não forem usados: remover as colunas.

alter table public.expense_records
  add column fuel_type text,
  add column full_tank boolean;

alter table public.expense_records
  add constraint expense_records_fuel_type_check
  check (fuel_type is null or length(btrim(fuel_type)) between 1 and 40);

alter table public.expense_records
  add constraint expense_records_fuel_metadata_check
  check (
    category = 'fuel'
    or (fuel_type is null and full_tank is null)
  );
