-- 색칠 완성 기록 지키기(2026-12-21, 하늘성·큰애 사진 완성이 두 번 사라짐).
-- 앱(cloud.js)이 서버 기록과 합쳐 올리지만, 예전 버전이나 옛 기록을 들고 있던 화면이 통째로 덮어쓰면 완성이 사라질 수 있다.
-- 그래서 서버가 직접 막는다: saves 의 색칠(game='color') 줄이 바뀔 때, 예전 줄에 있던 완성(color.done)이 새 줄에 없으면 다시 넣는다.
-- 그 그림에 '처음부터 다시'(color.reset) 표시가 있으면 앱이 정한 대로 둔다(일부러 지운 것).
-- Supabase SQL Editor 에서 한 번 실행. 여러 번 실행해도 된다.

create or replace function public.color_save_keep_done() returns trigger
language plpgsql as $$
declare
  od jsonb; nd jsonb; rs jsonb; k text; v jsonb; added boolean := false;
begin
  if new.game <> 'color' then return new; end if;
  begin
    od := coalesce((old.data->>'color.done')::jsonb, '{}'::jsonb);
    nd := coalesce((new.data->>'color.done')::jsonb, '{}'::jsonb);
    rs := coalesce((new.data->>'color.reset')::jsonb, '{}'::jsonb);
  exception when others then
    return new;   -- 모양이 이상하면 손대지 않는다
  end;
  for k, v in select key, value from jsonb_each(od) loop
    if nd ? k or rs ? k then continue; end if;
    nd := nd || jsonb_build_object(k, v);
    added := true;
  end loop;
  if added then
    new.data := jsonb_set(new.data, '{color.done}', to_jsonb(nd::text));
  end if;
  return new;
end $$;

drop trigger if exists color_save_keep_done on public.saves;
create trigger color_save_keep_done before update on public.saves
  for each row execute function public.color_save_keep_done();
