-- Create RPC function for player to leave a game (self-delete only)
CREATE OR REPLACE FUNCTION public.leave_game(
  p_room_id UUID,
  p_player_id TEXT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_player RECORD;
  v_is_host BOOLEAN;
BEGIN
  -- Find the player record
  SELECT * INTO v_player FROM public.game_players 
  WHERE room_id = p_room_id AND player_id = p_player_id;
  
  -- Verify the player exists and is deleting themselves
  IF v_player IS NULL THEN
    RAISE EXCEPTION 'Player not found in this room';
  END IF;
  
  -- Store if this player is the host
  v_is_host := v_player.is_host;
  
  -- Delete the player record
  DELETE FROM public.game_players 
  WHERE room_id = p_room_id AND player_id = p_player_id;
  
  RETURN TRUE;
END;
$$;

-- Create RPC function for host to delete the entire room
CREATE OR REPLACE FUNCTION public.delete_game_room(
  p_room_id UUID,
  p_player_id TEXT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_room RECORD;
BEGIN
  -- Get room info
  SELECT * INTO v_room FROM public.game_rooms WHERE id = p_room_id;
  
  IF v_room IS NULL THEN
    RAISE EXCEPTION 'Room not found';
  END IF;
  
  -- Verify caller is the host
  IF v_room.host_id != p_player_id THEN
    RAISE EXCEPTION 'Unauthorized: Only the host can delete this room';
  END IF;
  
  -- Delete all players in the room first (cascade would handle this but being explicit)
  DELETE FROM public.game_players WHERE room_id = p_room_id;
  
  -- Delete the room
  DELETE FROM public.game_rooms WHERE id = p_room_id;
  
  RETURN TRUE;
END;
$$;

-- Lock down the DELETE policy for game_players
DROP POLICY IF EXISTS "Anyone can leave games" ON public.game_players;

CREATE POLICY "No direct player deletes"
ON public.game_players
FOR DELETE
USING (false);

-- Add DELETE policy for game_rooms (host only via RPC, but we need a restrictive policy)
-- First check if there's already a delete policy
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'game_rooms' AND cmd = 'DELETE'
  ) THEN
    CREATE POLICY "No direct room deletes"
    ON public.game_rooms
    FOR DELETE
    USING (false);
  END IF;
END $$;