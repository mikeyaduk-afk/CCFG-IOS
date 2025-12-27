-- Create RPC function for host to kick a player
CREATE OR REPLACE FUNCTION public.kick_player(
  p_room_id UUID,
  p_host_player_id TEXT,
  p_player_record_id UUID
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_room RECORD;
  v_player RECORD;
BEGIN
  -- Get room info
  SELECT * INTO v_room FROM public.game_rooms WHERE id = p_room_id;
  
  IF v_room IS NULL THEN
    RAISE EXCEPTION 'Room not found';
  END IF;
  
  -- Verify caller is the host
  IF v_room.host_id != p_host_player_id THEN
    RAISE EXCEPTION 'Unauthorized: Only the host can kick players';
  END IF;
  
  -- Get player record
  SELECT * INTO v_player FROM public.game_players WHERE id = p_player_record_id;
  
  IF v_player IS NULL THEN
    RAISE EXCEPTION 'Player not found';
  END IF;
  
  -- Verify player is in this room
  IF v_player.room_id != p_room_id THEN
    RAISE EXCEPTION 'Player is not in this room';
  END IF;
  
  -- Don't allow host to kick themselves
  IF v_player.is_host THEN
    RAISE EXCEPTION 'Cannot kick the host';
  END IF;
  
  -- Only allow kicking during waiting or team_select phases
  IF v_room.status NOT IN ('waiting', 'team_select') THEN
    RAISE EXCEPTION 'Cannot kick players during an active game';
  END IF;
  
  -- Delete the player
  DELETE FROM public.game_players WHERE id = p_player_record_id;
  
  RETURN TRUE;
END;
$$;