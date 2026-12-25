-- DEC-REV-003, production unrcmdqzchicznoktbjl only. Run once.
begin;
create function public.review_gateway_limit(client_hash text, nonce_id uuid)
returns integer language plpgsql security definer set search_path='' as $$
declare k text := 'gw:' || nonce_id::text;
begin
  if nonce_id is null or client_hash is null or client_hash !~ '^[0-9a-f]{64}$' then return 403; end if;
  -- Same transaction for claim and quota. Conflicting claims wait for commit.
  insert into zl_reviews.limits(bucket,hits,expires) values(k,1,now()+interval '2 minutes')
    on conflict do nothing;
  if not found then return 403; end if;
  if public.review_limit(client_hash) is not true then
    delete from zl_reviews.limits where bucket=k;
    return 429;
  end if;
  return 200;
end $$;
revoke all on function public.review_gateway_limit(text,uuid) from public,anon,authenticated;
grant execute on function public.review_gateway_limit(text,uuid) to service_role;
notify pgrst,'reload schema';
commit;
