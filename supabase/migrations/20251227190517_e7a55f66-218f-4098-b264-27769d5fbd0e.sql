-- Create RPC function to update game room (host only operations)
CREATE OR REPLACE FUNCTION public.update_game_room_host(
  p_room_id UUID,
  p_player_id TEXT,
  p_game_mode TEXT DEFAULT NULL,
  p_deck_config JSONB DEFAULT NULL,
  p_status TEXT DEFAULT NULL,
  p_game_state JSONB DEFAULT NULL,
  p_current_player_id TEXT DEFAULT NULL,
  p_started_at TIMESTAMPTZ DEFAULT NULL,
  p_ended_at TIMESTAMPTZ DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_host_id TEXT;
BEGIN
  -- Get the host_id for this room
  SELECT host_id INTO v_host_id FROM public.game_rooms WHERE id = p_room_id;
  
  -- Verify caller is the host
  IF v_host_id IS NULL OR v_host_id != p_player_id THEN
    RAISE EXCEPTION 'Unauthorized: Only the host can update this room';
  END IF;
  
  -- Perform the update with only non-null values
  UPDATE public.game_rooms
  SET 
    game_mode = COALESCE(p_game_mode, game_mode),
    deck_config = COALESCE(p_deck_config, deck_config),
    status = COALESCE(p_status, status),
    game_state = COALESCE(p_game_state, game_state),
    current_player_id = COALESCE(p_current_player_id, current_player_id),
    started_at = COALESCE(p_started_at, started_at),
    ended_at = COALESCE(p_ended_at, ended_at)
  WHERE id = p_room_id;
  
  RETURN TRUE;
END;
$$;

-- Create RPC function to update game state (for current turn player or deputy)
CREATE OR REPLACE FUNCTION public.update_game_state(
  p_room_id UUID,
  p_player_id TEXT,
  p_game_state JSONB
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_room RECORD;
  v_player RECORD;
  v_current_team INTEGER;
BEGIN
  -- Get room info
  SELECT * INTO v_room FROM public.game_rooms WHERE id = p_room_id;
  
  IF v_room IS NULL THEN
    RAISE EXCEPTION 'Room not found';
  END IF;
  
  -- Get player info
  SELECT * INTO v_player FROM public.game_players 
  WHERE room_id = p_room_id AND player_id = p_player_id;
  
  IF v_player IS NULL THEN
    RAISE EXCEPTION 'Player not in this room';
  END IF;
  
  -- Deputy can always update (for action declarations)
  IF v_player.is_deputy THEN
    UPDATE public.game_rooms SET game_state = p_game_state WHERE id = p_room_id;
    RETURN TRUE;
  END IF;
  
  -- Host can update (for board resets, victory finalization)
  IF v_player.is_host THEN
    UPDATE public.game_rooms SET game_state = p_game_state WHERE id = p_room_id;
    RETURN TRUE;
  END IF;
  
  -- Check if it's this player's turn based on their team
  v_current_team := (v_room.game_state->>'currentPlayer')::INTEGER;
  
  IF v_player.team = v_current_team THEN
    UPDATE public.game_rooms SET game_state = p_game_state WHERE id = p_room_id;
    RETURN TRUE;
  END IF;
  
  RAISE EXCEPTION 'Unauthorized: Not your turn';
END;
$$;

-- Create RPC function for player to update their own record
CREATE OR REPLACE FUNCTION public.update_player_self(
  p_player_record_id UUID,
  p_player_id TEXT,
  p_team INTEGER DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_player RECORD;
BEGIN
  -- Get player record
  SELECT * INTO v_player FROM public.game_players WHERE id = p_player_record_id;
  
  -- Verify this is the player's own record
  IF v_player IS NULL OR v_player.player_id != p_player_id THEN
    RAISE EXCEPTION 'Unauthorized: Can only update your own record';
  END IF;
  
  -- Update the team if provided
  IF p_team IS NOT NULL THEN
    UPDATE public.game_players SET team = p_team WHERE id = p_player_record_id;
  END IF;
  
  RETURN TRUE;
END;
$$;

-- Create RPC function for host to update players (e.g., assign deputy)
CREATE OR REPLACE FUNCTION public.update_player_host(
  p_player_record_id UUID,
  p_host_player_id TEXT,
  p_is_deputy BOOLEAN DEFAULT NULL,
  p_team INTEGER DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_player RECORD;
  v_room RECORD;
BEGIN
  -- Get player record
  SELECT * INTO v_player FROM public.game_players WHERE id = p_player_record_id;
  
  IF v_player IS NULL THEN
    RAISE EXCEPTION 'Player not found';
  END IF;
  
  -- Get room and verify caller is host
  SELECT * INTO v_room FROM public.game_rooms WHERE id = v_player.room_id;
  
  IF v_room.host_id != p_host_player_id THEN
    RAISE EXCEPTION 'Unauthorized: Only host can update other players';
  END IF;
  
  -- Update the player
  UPDATE public.game_players 
  SET 
    is_deputy = COALESCE(p_is_deputy, is_deputy),
    team = CASE WHEN p_team IS NOT NULL THEN p_team ELSE team END
  WHERE id = p_player_record_id;
  
  RETURN TRUE;
END;
$$;

-- Now make the update policies more restrictive
-- Drop the overly permissive policies
DROP POLICY IF EXISTS "Anyone can update game rooms" ON public.game_rooms;
DROP POLICY IF EXISTS "Anyone can update players" ON public.game_players;

-- Create restrictive update policies (no direct updates allowed - must use RPC)
CREATE POLICY "No direct room updates"
ON public.game_rooms
FOR UPDATE
USING (false);

CREATE POLICY "No direct player updates"
ON public.game_players
FOR UPDATE
USING (false);