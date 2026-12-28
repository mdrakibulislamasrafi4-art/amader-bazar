create table unions(id serial primary key,name text not null unique);
create table villages(id serial primary key,union_id int not null references unions on delete cascade,name text not null,unique(union_id,name));
create table categories(id serial primary key,name text not null unique);
insert into unions(name) values('চর বিশ্বাস'),('চর কাজল');
insert into categories(name) select unnest(array['মোবাইল ও ইলেকট্রনিক্স','মোটরসাইকেল ও গাড়ি','গরু ও ছাগল','কৃষি পণ্য','জমি ও বাড়ি','আসবাবপত্র','পোশাক','মাছ ও খাদ্যপণ্য','কম্পিউটার','অন্যান্য']);

create table profiles(id uuid primary key references auth.users on delete cascade,name text not null,phone text,union_id int references unions on delete set null,village_id int references villages on delete set null,is_admin boolean not null default false,blocked boolean not null default false);

create table products(id uuid primary key default gen_random_uuid(),user_id uuid not null default auth.uid() references profiles on delete cascade,seller_name text,
title text not null check(length(title) between 3 and 100),price numeric not null check(price>=0),description text not null check(length(description)<=2000),
condition text not null check(condition in('new','used')),category_id int not null references categories,union_id int not null references unions,village_id int references villages on delete set null,
phone text not null,whatsapp text,images text[] not null check(cardinality(images) between 1 and 10),
status text not null default 'pending' check(status in('pending','approved','rejected','sold')),featured boolean not null default false,views int not null default 0,created_at timestamptz not null default now());

create table favorites(user_id uuid default auth.uid() references profiles on delete cascade,product_id uuid references products on delete cascade,primary key(user_id,product_id));
create table reports(id serial primary key,user_id uuid default auth.uid() references profiles on delete cascade,product_id uuid not null references products on delete cascade,reason text not null check(length(reason)<=500),unique(user_id,product_id));

create function is_admin() returns boolean language sql security definer set search_path=public stable as $$select coalesce((select is_admin from profiles where id=auth.uid()),false)$$;
create function is_blocked() returns boolean language sql security definer set search_path=public stable as $$select coalesce((select blocked from profiles where id=auth.uid()),false)$$;

create function new_user() returns trigger language plpgsql security definer set search_path=public as $$begin
insert into profiles(id,name,phone) values(new.id,coalesce(new.raw_user_meta_data->>'name','ব্যবহারকারী'),split_part(new.email,'@',1));return new;end$$;
create trigger on_signup after insert on auth.users for each row execute function new_user();

create function guard_product() returns trigger language plpgsql as $$begin
if tg_op='INSERT' then new.seller_name:=(select name from profiles where id=new.user_id);
else new.seller_name:=old.seller_name;new.user_id:=old.user_id;new.created_at:=old.created_at;end if;
if current_user='authenticated' and not is_admin() then
 if tg_op='INSERT' then
  if(select count(*) from products where user_id=auth.uid() and created_at>now()-interval '1 day')>=10 then raise exception 'দিনে সর্বোচ্চ ১০টি বিজ্ঞাপন';end if;
  new.status:='pending';new.featured:=false;new.views:=0;new.created_at:=now();
 else
  new.featured:=old.featured;new.views:=old.views;
  if (to_jsonb(new)-'status') is distinct from (to_jsonb(old)-'status') then new.status:='pending';
  elsif not(new.status='sold' and old.status='approved') then new.status:=old.status;end if;
 end if;
end if;return new;end$$;
create trigger guard before insert or update on products for each row execute function guard_product();

create function add_view(pid uuid) returns void language sql security definer set search_path=public as $$update products set views=views+1 where id=pid and status='approved'$$;
create function set_blocked(uid uuid,val boolean) returns void language plpgsql security definer set search_path=public as $$begin
if not is_admin() then raise exception 'forbidden';end if;
update profiles set blocked=val where id=uid;
if val then update products set status='rejected' where user_id=uid;end if;end$$;

alter table unions enable row level security;alter table villages enable row level security;alter table categories enable row level security;
alter table profiles enable row level security;alter table products enable row level security;alter table favorites enable row level security;alter table reports enable row level security;
do $$declare t text;begin foreach t in array array['unions','villages','categories'] loop
execute format('create policy r on %I for select using(true)',t);
execute format('create policy w on %I for all using(is_admin()) with check(is_admin())',t);end loop;end$$;
create policy r on profiles for select using(id=auth.uid() or is_admin());
create policy u on profiles for update using(id=auth.uid());
revoke update on profiles from anon,authenticated;
grant update(name,union_id,village_id) on profiles to authenticated;
create policy r on products for select using(status in('approved','sold') or user_id=auth.uid() or is_admin());
create policy i on products for insert with check(user_id=auth.uid() and not is_blocked());
create policy u on products for update using((user_id=auth.uid() and not is_blocked()) or is_admin());
create policy d on products for delete using(user_id=auth.uid() or is_admin());
create policy a on favorites for all using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy i on reports for insert with check(user_id=auth.uid());
create policy r on reports for select using(is_admin());
create policy d on reports for delete using(is_admin());

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('ads','ads',true,3145728,array['image/jpeg','image/png','image/webp']);
create policy ads_up on storage.objects for insert to authenticated with check(bucket_id='ads' and (storage.foldername(name))[1]=auth.uid()::text and not public.is_blocked());
