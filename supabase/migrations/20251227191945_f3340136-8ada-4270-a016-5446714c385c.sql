-- Create validation function for deck_config JSONB
CREATE OR REPLACE FUNCTION public.validate_deck_config(config JSONB)
RETURNS BOOLEAN
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  -- Check required fields exist
  IF NOT (config ? 'pathway' AND config ? 'sheriff' AND config ? 'draw' AND
          config ? 'drink' AND config ? 'stickem' AND config ? 'lasso' AND config ? 'ride') THEN
    RAISE EXCEPTION 'Missing required deck_config fields';
  END IF;
  
  -- Validate all values are integers and within reasonable ranges
  IF NOT (
    (config->>'pathway')::int BETWEEN 0 AND 100 AND
    (config->>'sheriff')::int BETWEEN 0 AND 30 AND
    (config->>'draw')::int BETWEEN 0 AND 30 AND
    (config->>'drink')::int BETWEEN 0 AND 30 AND
    (config->>'stickem')::int BETWEEN 0 AND 30 AND
    (config->>'lasso')::int BETWEEN 0 AND 30 AND
    (config->>'ride')::int BETWEEN 0 AND 30
  ) THEN
    RAISE EXCEPTION 'Deck values out of valid range (0-100 for pathway, 0-30 for others)';
  END IF;
  
  RETURN TRUE;
EXCEPTION
  WHEN OTHERS THEN
    RAISE EXCEPTION 'Invalid deck_config: %', SQLERRM;
END;
$$;

-- Create validation function for game_state JSONB
CREATE OR REPLACE FUNCTION public.validate_game_state(state JSONB)
RETURNS BOOLEAN
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  -- Check required fields exist
  IF NOT (state ? 'currentPlayer' AND state ? 'cards' AND state ? 'gameOver') THEN
    RAISE EXCEPTION 'Missing required game_state fields: currentPlayer, cards, gameOver';
  END IF;
  
  -- Validate currentPlayer is 1 or 2
  IF NOT ((state->>'currentPlayer')::int IN (1, 2)) THEN
    RAISE EXCEPTION 'currentPlayer must be 1 or 2';
  END IF;
  
  -- Validate cards is an array
  IF jsonb_typeof(state->'cards') != 'array' THEN
    RAISE EXCEPTION 'cards must be an array';
  END IF;
  
  -- Validate cards array length (reasonable limit)
  IF jsonb_array_length(state->'cards') > 200 THEN
    RAISE EXCEPTION 'Too many cards (max 200)';
  END IF;
  
  -- Validate gameOver is a boolean
  IF jsonb_typeof(state->'gameOver') != 'boolean' THEN
    RAISE EXCEPTION 'gameOver must be a boolean';
  END IF;
  
  RETURN TRUE;
EXCEPTION
  WHEN OTHERS THEN
    RAISE EXCEPTION 'Invalid game_state: %', SQLERRM;
END;
$$;

-- Update update_game_room_host to validate JSONB inputs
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
  
  -- Validate deck_config if provided
  IF p_deck_config IS NOT NULL THEN
    PERFORM public.validate_deck_config(p_deck_config);
  END IF;
  
  -- Validate game_state if provided
  IF p_game_state IS NOT NULL THEN
    PERFORM public.validate_game_state(p_game_state);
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

-- Update update_game_state to validate JSONB input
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
  
  -- Validate game_state before updating
  PERFORM public.validate_game_state(p_game_state);
  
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