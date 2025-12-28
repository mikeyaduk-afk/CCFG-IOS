CREATE OR REPLACE FUNCTION public.update_player_self(
  p_player_record_id uuid, 
  p_player_id text, 
  p_team integer DEFAULT NULL::integer, 
  p_clear_team boolean DEFAULT false,
  p_is_deputy boolean DEFAULT NULL::boolean
)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_player RECORD;
  v_existing_deputy RECORD;
BEGIN
  -- Get player record
  SELECT * INTO v_player FROM public.game_players WHERE id = p_player_record_id;
  
  -- Verify this is the player's own record
  IF v_player IS NULL OR v_player.player_id != p_player_id THEN
    RAISE EXCEPTION 'Unauthorized: Can only update your own record';
  END IF;
  
  -- If trying to become deputy, check if another deputy already exists
  IF p_is_deputy = true THEN
    SELECT * INTO v_existing_deputy FROM public.game_players 
    WHERE room_id = v_player.room_id 
      AND is_deputy = true 
      AND id != p_player_record_id;
    
    IF v_existing_deputy IS NOT NULL THEN
      RAISE EXCEPTION 'Deputy position already filled';
    END IF;
  END IF;
  
  -- Update the team if provided OR if explicitly clearing
  IF p_team IS NOT NULL THEN
    UPDATE public.game_players SET team = p_team, is_deputy = false WHERE id = p_player_record_id;
  ELSIF p_clear_team OR p_is_deputy = true THEN
    UPDATE public.game_players SET team = NULL WHERE id = p_player_record_id;
  END IF;
  
  -- Update is_deputy if provided
  IF p_is_deputy IS NOT NULL THEN
    UPDATE public.game_players SET is_deputy = p_is_deputy WHERE id = p_player_record_id;
  END IF;
  
  RETURN TRUE;
END;
$function$