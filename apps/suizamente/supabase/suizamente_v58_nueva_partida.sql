BEGIN;
-- Add only the new switch; preserve every published mode rule and its history.
UPDATE suizamente_private.modos_configuracion SET modos=jsonb_set(modos,'{nuevaPartida}',
 '{"activo":true,"ordenSolo":["misterio","verdaderoFalso","masOMenos","minuto","wortli"],"ordenParaDos":["espejo"]}'::jsonb)
 WHERE id AND NOT modos ? 'nuevaPartida';
CREATE OR REPLACE FUNCTION public.suizamente_modos_pagina(p_action text,p_args jsonb DEFAULT '{}',p_guest_id uuid DEFAULT NULL,p_guest_token text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE actor text;cfg jsonb;solo jsonb:='[]';duo jsonb:='[]';retos jsonb;item jsonb;mode text;key text;rules jsonb;ficha text;pending integer;best integer;fresh boolean;resume suizamente_private.modos_rondas;target text;total integer:=0;hoy date:=suizamente_private.v7_hoy();
BEGIN
 SELECT modos->'nuevaPartida' INTO cfg FROM suizamente_private.modos_configuracion WHERE id;
 IF p_action<>'modos_pagina' OR NOT coalesce((cfg->>'activo')::boolean,false) THEN RAISE EXCEPTION 'SZV2:404:Ruta no disponible';END IF;
 actor:=suizamente_private.mej_actor();PERFORM pg_advisory_xact_lock(hashtextextended('suizamente:api:'||actor,0));
 IF suizamente_private.mej_activa('misterio') THEN
  SELECT CASE WHEN terminado THEN 'Hoy ya lo has jugado' ELSE 'Hoy · '||(suizamente_private.mej_config()#>>'{misterio,pistas}')||' pistas' END INTO ficha FROM suizamente_private.misterio_intentos WHERE persona=actor AND fecha=hoy;
  ficha:=coalesce(ficha,'Hoy · '||(suizamente_private.mej_config()#>>'{misterio,pistas}')||' pistas');
  solo:=solo||jsonb_build_array(jsonb_build_object('id','misterio','clave','misterio','nombre','El misterio del día','icono','misterio','to','/suizamente/misterio','linea',ficha,'ficha',ficha,'globo',CASE WHEN EXISTS(SELECT 1 FROM suizamente_private.misterios WHERE fecha=hoy) AND NOT EXISTS(SELECT 1 FROM suizamente_private.misterio_intentos WHERE persona=actor AND fecha=hoy AND terminado) THEN '!' ELSE NULL END));
 END IF;
 FOREACH mode IN ARRAY ARRAY['verdadero','masmenos'] LOOP
  key:=CASE mode WHEN 'verdadero' THEN 'verdaderoFalso' ELSE 'masOMenos' END;rules:=suizamente_private.modo55_reglas(mode);
  CONTINUE WHEN NOT coalesce((rules->>'activo')::boolean,false);
  SELECT count(*),min('/suizamente/reto/'||r.codigo) INTO pending,target FROM suizamente_private.modos_retos r JOIN suizamente_private.suizamente_jugadores j ON j.jugador_id=r.creador AND NOT j.bloqueado AND NOT j.renombrar WHERE r.rival=actor AND r.modo=mode AND r.caduca>clock_timestamp() AND NOT EXISTS(SELECT 1 FROM suizamente_private.modos_retos_jugadas p JOIN suizamente_private.modos_rondas g ON g.id=p.ronda WHERE p.reto=r.id AND p.persona=actor AND g.terminada IS NOT NULL);
  SELECT coalesce(max(record),0) INTO best FROM suizamente_private.modos_perfiles WHERE persona=actor AND modo=mode;
  SELECT NOT EXISTS(SELECT 1 FROM suizamente_private.modos_rondas WHERE persona=actor AND modo=mode) AND clock_timestamp()<publicada+make_interval(days=>(rules->>'diasConFichaNuevo')::integer) INTO fresh FROM suizamente_private.modos_configuracion WHERE id;
  SELECT * INTO resume FROM suizamente_private.modos_rondas WHERE persona=actor AND modo=mode AND dia=hoy AND terminada IS NULL ORDER BY creada DESC LIMIT 1;
  ficha:=CASE WHEN resume.id IS NOT NULL THEN 'Sigue: '||CASE mode WHEN 'verdadero' THEN 'frase ' ELSE 'cifra ' END||(resume.posicion+1)||' de '||jsonb_array_length(resume.elementos) WHEN pending>0 THEN (SELECT j.apodo||' te ha retado' FROM suizamente_private.modos_retos r JOIN suizamente_private.suizamente_jugadores j ON j.jugador_id=r.creador WHERE '/suizamente/reto/'||r.codigo=target) WHEN fresh THEN 'Nuevo' ELSE 'Récord '||best END;
  item:=jsonb_build_object('id',mode,'clave',key,'nombre',CASE mode WHEN 'verdadero' THEN '¿Verdadero o falso?' ELSE '¿Más o menos?' END,'icono',CASE mode WHEN 'verdadero' THEN 'verdadero-falso' ELSE 'mas-o-menos' END,'to',CASE WHEN resume.id IS NOT NULL THEN '/suizamente/'||mode||'/'||resume.id ELSE coalesce(target,'/suizamente/'||mode) END,'linea',CASE mode WHEN 'verdadero' THEN (rules->>'frases')||' frases curiosas sobre Suiza' ELSE (rules->>'cifras')||' cifras de Suiza para comparar' END,'ficha',ficha,'nuevo',fresh,'globo',pending);
  solo:=solo||jsonb_build_array(item);total:=total+pending;
 END LOOP;
 IF suizamente_private.mej_activa('minuto') THEN
  SELECT coalesce(max(puntos),0) INTO best FROM suizamente_private.minuto_partidas WHERE persona=actor AND estado='terminado';
  solo:=solo||jsonb_build_array(jsonb_build_object('id','minuto','clave','minuto','nombre','El minuto suizo','icono','crono','to','/suizamente/minuto','linea','Acierta todo lo que puedas en '||(suizamente_private.mej_config()#>>'{minuto,segundos}')||' s','ficha','Récord '||best));
 END IF;
 IF suizamente_private.mej_activa('wortli') THEN solo:=solo||jsonb_build_array(jsonb_build_object('id','wortli','clave','wortli','nombre','Wörtli','icono','wortli','to','/suizamente/wortli','linea','Adivina una palabra en alemán o suizo alemán','ficha','Letra a letra'));END IF;
 IF suizamente_private.mej_activa('espejo') THEN
  SELECT coalesce(jsonb_agg(jsonb_build_object('id',r.id,'persona',suizamente_private.mej_persona(r.creador),'caduca',r.caduca,'to','/suizamente/espejo/'||r.id) ORDER BY r.caduca,r.id),'[]') INTO retos FROM suizamente_private.espejo_retos r JOIN suizamente_private.suizamente_jugadores j ON j.jugador_id=r.creador AND NOT j.bloqueado AND NOT j.renombrar WHERE r.rival=actor AND r.estado='esperando' AND r.caduca>clock_timestamp() AND NOT EXISTS(SELECT 1 FROM suizamente_private.espejo_jugadas p WHERE p.reto=r.id AND p.persona=actor AND p.terminado);
  pending:=jsonb_array_length(retos);total:=total+pending;
  duo:=jsonb_build_array(jsonb_build_object('id','espejo','clave','espejo','nombre','Reto espejo','icono','espejo','to','/suizamente/espejo','linea','Las mismas preguntas, cada persona cuando quiera','ficha','Sin turnos','globo',pending,'retos',retos));
 END IF;
 SELECT coalesce(jsonb_agg(value ORDER BY coalesce((SELECT min(n) FROM jsonb_array_elements_text(cfg->'ordenSolo') WITH ORDINALITY o(k,n) WHERE k=value->>'clave'),1000),n),'[]') INTO solo FROM jsonb_array_elements(solo) WITH ORDINALITY m(value,n);
 SELECT coalesce(jsonb_agg(value ORDER BY coalesce((SELECT min(n) FROM jsonb_array_elements_text(cfg->'ordenParaDos') WITH ORDINALITY o(k,n) WHERE k=value->>'clave'),1000),n),'[]') INTO duo FROM jsonb_array_elements(duo) WITH ORDINALITY m(value,n);
 RETURN jsonb_build_object('solo',solo,'paraDos',duo,'totalRetos',total,'servidorAhora',clock_timestamp());
END $$;
REVOKE ALL ON FUNCTION public.suizamente_modos_pagina(text,jsonb,uuid,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.suizamente_modos_pagina(text,jsonb,uuid,text) TO authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
