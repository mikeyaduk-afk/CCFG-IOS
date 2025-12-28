CREATE OR REPLACE FUNCTION public.update_player_self(p_player_record_id uuid, p_player_id text, p_team integer DEFAULT NULL::integer, p_clear_team boolean DEFAULT false)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_player RECORD;
BEGIN
  -- Get player record
  SELECT * INTO v_player FROM public.game_players WHERE id = p_player_record_id;
  
  -- Verify this is the player's own record
  IF v_player IS NULL OR v_player.player_id != p_player_id THEN
    RAISE EXCEPTION 'Unauthorized: Can only update your own record';
  END IF;
  
  -- Update the team if provided OR if explicitly clearing
  IF p_team IS NOT NULL THEN
    UPDATE public.game_players SET team = p_team WHERE id = p_player_record_id;
  ELSIF p_clear_team THEN
    UPDATE public.game_players SET team = NULL WHERE id = p_player_record_id;
  END IF;
  
  RETURN TRUE;
END;
$function$