-- Create RPC function for validated player joins
CREATE OR REPLACE FUNCTION public.join_game(
  p_room_id UUID,
  p_player_id TEXT,
  p_player_name TEXT,
  p_is_host BOOLEAN DEFAULT FALSE
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_room RECORD;
  v_existing_player RECORD;
  v_player_count INTEGER;
  v_max_players INTEGER := 20;
  v_new_player_id UUID;
BEGIN
  -- Validate player_name (basic sanitization)
  IF p_player_name IS NULL OR length(trim(p_player_name)) < 1 THEN
    RAISE EXCEPTION 'Player name cannot be empty';
  END IF;
  
  IF length(p_player_name) > 50 THEN
    RAISE EXCEPTION 'Player name too long (max 50 characters)';
  END IF;
  
  -- Check if room exists
  SELECT * INTO v_room FROM public.game_rooms WHERE id = p_room_id;
  
  IF v_room IS NULL THEN
    RAISE EXCEPTION 'Room not found';
  END IF;
  
  -- Check room status - only allow joining waiting or team_select rooms
  IF v_room.status NOT IN ('waiting', 'team_select') THEN
    RAISE EXCEPTION 'Cannot join room - game already in progress or finished';
  END IF;
  
  -- Check if player is already in the room
  SELECT * INTO v_existing_player FROM public.game_players 
  WHERE room_id = p_room_id AND player_id = p_player_id;
  
  IF v_existing_player IS NOT NULL THEN
    -- Player already in room, return their existing record id
    RETURN v_existing_player.id;
  END IF;
  
  -- Check room capacity
  SELECT COUNT(*) INTO v_player_count FROM public.game_players WHERE room_id = p_room_id;
  
  IF v_player_count >= v_max_players THEN
    RAISE EXCEPTION 'Room is full (max % players)', v_max_players;
  END IF;
  
  -- Insert the new player
  INSERT INTO public.game_players (room_id, player_id, player_name, is_host)
  VALUES (p_room_id, p_player_id, trim(p_player_name), p_is_host)
  RETURNING id INTO v_new_player_id;
  
  RETURN v_new_player_id;
END;
$$;

-- Lock down direct INSERT on game_players - must go through RPC
DROP POLICY IF EXISTS "Anyone can join games" ON public.game_players;

CREATE POLICY "No direct player inserts"
ON public.game_players
FOR INSERT
WITH CHECK (false);