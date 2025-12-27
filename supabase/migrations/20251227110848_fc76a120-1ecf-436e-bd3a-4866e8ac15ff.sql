-- Create game rooms table for multiplayer sessions
CREATE TABLE public.game_rooms (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  room_code TEXT NOT NULL UNIQUE,
  host_id TEXT NOT NULL,
  game_mode TEXT NOT NULL DEFAULT 'classic',
  deck_config JSONB NOT NULL,
  status TEXT NOT NULL DEFAULT 'waiting',
  current_player_id TEXT,
  game_state JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  started_at TIMESTAMP WITH TIME ZONE,
  ended_at TIMESTAMP WITH TIME ZONE
);

-- Create players table for room participants
CREATE TABLE public.game_players (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID REFERENCES public.game_rooms(id) ON DELETE CASCADE NOT NULL,
  player_id TEXT NOT NULL,
  player_name TEXT NOT NULL,
  team INTEGER,
  is_deputy BOOLEAN NOT NULL DEFAULT false,
  is_host BOOLEAN NOT NULL DEFAULT false,
  joined_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(room_id, player_id)
);

-- Create index for faster room code lookups
CREATE INDEX idx_room_code ON public.game_rooms(room_code);
CREATE INDEX idx_room_status ON public.game_rooms(status);
CREATE INDEX idx_players_room ON public.game_players(room_id);

-- Enable realtime for both tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.game_rooms;
ALTER PUBLICATION supabase_realtime ADD TABLE public.game_players;

-- RLS policies - allow public access for anonymous multiplayer
ALTER TABLE public.game_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_players ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read game rooms
CREATE POLICY "Anyone can view game rooms" 
ON public.game_rooms 
FOR SELECT 
USING (true);

-- Allow anyone to create game rooms
CREATE POLICY "Anyone can create game rooms" 
ON public.game_rooms 
FOR INSERT 
WITH CHECK (true);

-- Allow anyone to update game rooms
CREATE POLICY "Anyone can update game rooms" 
ON public.game_rooms 
FOR UPDATE 
USING (true);

-- Allow anyone to view players
CREATE POLICY "Anyone can view players" 
ON public.game_players 
FOR SELECT 
USING (true);

-- Allow anyone to join games
CREATE POLICY "Anyone can join games" 
ON public.game_players 
FOR INSERT 
WITH CHECK (true);

-- Allow anyone to update players
CREATE POLICY "Anyone can update players" 
ON public.game_players 
FOR UPDATE 
USING (true);

-- Allow anyone to leave games
CREATE POLICY "Anyone can leave games" 
ON public.game_players 
FOR DELETE 
USING (true);