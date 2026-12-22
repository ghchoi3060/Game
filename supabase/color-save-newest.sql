-- 색칠 저장 지키기(2026-12-22 저장 방식을 새로 짬): 그림마다 기록 하나 'color.p.<그림>' = {"b":칠한 칸,"d":완성 날짜,"t":초,"at":저장 시각(ms)}
-- 서버도 앱과 같은 규칙: 그림마다 '나중에 저장된(at 큰) 쪽'만 남긴다. 예전 기기나 옛 기록을 들고 있던 화면이 더 오래된 기록으로 올려도 서버의 새 기록을 덮지 못한다.
-- 예전 장치(color_save_keep_done: 예전 color.done 을 다시 넣던 것)는 지운다.
-- Supabase SQL Editor 에서 한 번 실행. 여러 번 실행해도 된다.

create or replace function public.color_save_newest() returns trigger
language plpgsql as $$
declare
  k text; ov text; nv text; oa numeric; na numeric; d jsonb;
begin
  if new.game <> 'color' then return new; end if;
  d := new.data;
  for k, ov in select key, value #>> '{}' from jsonb_each(old.data) where key like 'color.p.%' loop
    nv := d ->> k;
    begin
      oa := coalesce((ov::jsonb ->> 'at')::numeric, 0);
      na := case when nv is null then -1 else coalesce((nv::jsonb ->> 'at')::numeric, 0) end;
    exception when others then
      continue;   -- 모양이 이상한 기록은 손대지 않는다
    end;
    if na < oa then
      d := jsonb_set(d, array[k], to_jsonb(ov));
    end if;
  end loop;
  new.data := d;
  return new;
end $$;

drop trigger if exists color_save_keep_done on public.saves;
drop trigger if exists color_save_newest on public.saves;
create trigger color_save_newest before update on public.saves
  for each row execute function public.color_save_newest();
