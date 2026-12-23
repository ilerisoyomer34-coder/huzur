-- Huzur bildirim sunucusu: abonelikler ve dakikalık zamanlayıcı.
-- Şema dışarıya (Data API) açılmaz; yalnızca "huzur" işlevi ve zamanlayıcı kullanır.
create extension if not exists pg_cron;
create extension if not exists pg_net;
create schema if not exists huzur;
revoke all on schema huzur from public;

create table if not exists huzur.ayar(ad text primary key, deger jsonb not null);
create table if not exists huzur.abone(
  endpoint text primary key, p256dh text not null, auth text not null, pref jsonb not null,
  next_at bigint not null, next jsonb not null, fails int not null default 0, test_at bigint not null default 0,
  v int not null default 1, kilit bigint not null default 0);
create index if not exists abone_sira on huzur.abone(next_at);
alter table huzur.ayar enable row level security;
alter table huzur.abone enable row level security;

-- Zamanlayıcının parolası burada üretilir, depoya yazılmaz.
insert into huzur.ayar values('cron', to_jsonb(gen_random_uuid()::text || gen_random_uuid()::text)) on conflict do nothing;

-- Her dakika: zamanı gelen bildirim varsa (ya da saat başında) işlevi çağır.
-- İşlevin adresini, ilk açılışta işlevin kendisi "url" olarak yazar.
select cron.schedule('huzur-vakit', '* * * * *', $$
  select net.http_post(url := u.deger #>> '{}', body := '{}'::jsonb, timeout_milliseconds := 50000,
    headers := jsonb_build_object('content-type', 'application/json', 'x-huzur', c.deger #>> '{}'))
  from huzur.ayar u, huzur.ayar c
  where u.ad = 'url' and c.ad = 'cron'
    and (extract(minute from now()) = 0 or exists (select 1 from huzur.abone where next_at <= extract(epoch from now()) * 1000 + 1000))
$$);
select cron.schedule('huzur-temizlik', '17 1 * * *', $$ delete from cron.job_run_details where end_time < now() - interval '2 days' $$);
