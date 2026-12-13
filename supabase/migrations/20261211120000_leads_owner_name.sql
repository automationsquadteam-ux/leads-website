-- ---------------------------------------------------------------------------
-- 0048 - leads.owner_name: the owner/founder/director named on the lead's own
-- website, written by the n8n lead-generation workflow from the maps scraper.
--
-- Nullable and never required. The scraper only returns a name that appears
-- word for word on the fetched page next to a role (owner, founder, director,
-- manager), so an empty value is normal and means "greet with a plain Hello".
-- Re-runnable.
-- ---------------------------------------------------------------------------
alter table public.leads add column if not exists owner_name text;

comment on column public.leads.owner_name is
  'Full name of the owner, founder or director as written on the business''s own website. Verified by the maps scraper against the page text. Null when the site names nobody.';
