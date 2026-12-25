begin;
create schema zl_reviews;
revoke all on schema zl_reviews from public, anon, authenticated, service_role;

create table zl_reviews.moderators (
  user_id uuid primary key references auth.users(id) on delete cascade
);
create table zl_reviews.entries (
  id uuid primary key default gen_random_uuid(),
  request_id uuid unique not null,
  customer_name text not null check (char_length(customer_name) between 1 and 100 and customer_name ~ '[^[:space:]]' and customer_name !~ '[[:cntrl:]]'),
  company_name text check (char_length(company_name) between 1 and 120 and company_name ~ '[^[:space:]]' and company_name !~ '[[:cntrl:]]'),
  service_type text not null check (service_type in ('website-development','website-redesign','custom-business-system','business-automation','digital-product','zuraclass','other')),
  rating smallint not null check (rating between 1 and 5),
  review_text text not null check (char_length(review_text) between 1 and 1000 and review_text ~ '[^[:space:]]'
    and translate(review_text,E'\n\r\t','') !~ '[[:cntrl:]]'),
  language text not null check (language in ('id','en')),
  publication_consent boolean not null default false,
  moderation_status text not null default 'pending' check (moderation_status in ('pending','published','rejected','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz,
  check ((moderation_status='published') = (published_at is not null)),
  check (moderation_status <> 'published' or publication_consent)
);
create index on zl_reviews.entries(created_at desc,id);
create index on zl_reviews.entries(published_at desc) where moderation_status='published';
create table zl_reviews.limits (bucket text primary key, hits int not null, expires timestamptz not null);
alter table zl_reviews.entries enable row level security;
alter table zl_reviews.moderators enable row level security;
alter table zl_reviews.limits enable row level security;
-- No permissive policies. Clients have no table access, including moderators.
revoke all on all tables in schema zl_reviews from public, anon, authenticated, service_role;

create function public.review_limit(client_hash text) returns boolean
language plpgsql security definer set search_path='' as $$
declare k text; n integer;
begin
  if client_hash is null or client_hash !~ '^[0-9a-f]{64}$' then return false; end if;
  delete from zl_reviews.limits where expires<=now();
  foreach k in array array['global',client_hash] loop
    insert into zl_reviews.limits values(k,1,now()+interval '10 minutes')
      on conflict(bucket) do update set hits=zl_reviews.limits.hits+1 returning hits into n;
    if n > (case when k='global' then 500 else 10 end) then return false; end if;
  end loop;
  return true;
end $$;

create function public.review_submit(request_id uuid, payload jsonb) returns uuid
language plpgsql security definer set search_path='' as $$
declare r zl_reviews.entries;
begin
  insert into zl_reviews.entries(request_id,customer_name,company_name,service_type,rating,review_text,language,publication_consent)
    values ($1,payload->>'customer_name',nullif(payload->>'company_name',''),payload->>'service_type',
      (payload->>'rating')::smallint,payload->>'review_text',payload->>'language',(payload->>'publication_consent')::boolean)
    on conflict do nothing returning * into r;
  if r.id is null then
    select * into strict r from zl_reviews.entries e where e.request_id=$1;
    if (to_jsonb(r) - array['id','request_id','created_at','updated_at','published_at','moderation_status'])
       is distinct from payload then raise exception 'Conflicting retry'; end if;
  end if;
  return r.id;
end $$;

create function public.review_stories()
returns table(customer_name text,company_name text,service_type text,rating smallint,review_text text)
language sql stable security definer set search_path='' as $$
  select customer_name,company_name,service_type,rating,review_text from zl_reviews.entries
  where moderation_status='published' and publication_consent and published_at is not null
  order by published_at desc,id limit 6
$$;

create function public.review_queue(stars integer default null, service text default null, page_no integer default 0)
returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
  if not exists(select 1 from zl_reviews.moderators where user_id=auth.uid()) then
    raise insufficient_privilege; end if;
  return jsonb_build_object('pending',(select count(*) from zl_reviews.entries where moderation_status='pending'),
    'items',coalesce((select jsonb_agg(to_jsonb(q)-'request_id') from (
      select * from zl_reviews.entries where (stars is null or rating=stars) and (service is null or service_type=service)
      order by created_at desc,id limit 21 offset greatest(0,page_no)::bigint*20
    ) q),'[]'::jsonb));
end $$;

create function public.review_moderate(entry_id uuid, action text, version_at timestamptz)
returns boolean language plpgsql security definer set search_path='' as $$
begin
  if not exists(select 1 from zl_reviews.moderators where user_id=auth.uid()) then
    raise insufficient_privilege; end if;
  update zl_reviews.entries set moderation_status=action, updated_at=clock_timestamp(),
    published_at=case when action='published' then now() end
    where id=entry_id and updated_at=version_at and (action<>'published' or publication_consent)
    and (action<>'pending' or moderation_status='published');
  return found;
end $$;

revoke all on function public.review_limit(text),public.review_submit(uuid,jsonb),public.review_queue(integer,text,integer),
  public.review_moderate(uuid,text,timestamptz),public.review_stories() from public,anon,authenticated,service_role;
grant execute on function public.review_limit(text),public.review_submit(uuid,jsonb) to service_role;
grant execute on function public.review_queue(integer,text,integer),public.review_moderate(uuid,text,timestamptz) to authenticated;
grant execute on function public.review_stories() to anon,authenticated;
commit;
