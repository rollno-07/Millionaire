-- Add comprehensive tracking tables for credit history, habit completions, and user sessions

-- Create credit_history table for detailed tracking
CREATE TABLE IF NOT EXISTS credit_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  credit_amount DECIMAL(10,2) NOT NULL,
  change_amount DECIMAL(10,2) NOT NULL,
  change_type TEXT NOT NULL CHECK (change_type IN ('increase', 'decrease', 'penalty', 'bonus')),
  reason TEXT,
  habit_id UUID REFERENCES habits(id) ON DELETE SET NULL,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  minute_timestamp BIGINT NOT NULL -- Store minute since epoch for tracking
);

-- Create habit_completions table for detailed completion tracking
CREATE TABLE IF NOT EXISTS habit_completions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  habit_id UUID REFERENCES habits(id) ON DELETE CASCADE NOT NULL,
  completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  minute_timestamp BIGINT NOT NULL, -- Store minute since epoch
  credit_earned DECIMAL(10,2) NOT NULL,
  roi_percentage DECIMAL(5,2) NOT NULL
);

-- Create user_sessions table for login/logout tracking
CREATE TABLE IF NOT EXISTS user_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  login_time TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  logout_time TIMESTAMP WITH TIME ZONE,
  session_duration INTEGER, -- Duration in minutes
  is_active BOOLEAN DEFAULT TRUE
);

-- Enable RLS on new tables
ALTER TABLE credit_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE habit_completions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_sessions ENABLE ROW LEVEL SECURITY;

-- Create policies for credit_history
CREATE POLICY "Users can view own credit history" ON credit_history
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own credit history" ON credit_history
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create policies for habit_completions
CREATE POLICY "Users can view own habit completions" ON habit_completions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own habit completions" ON habit_completions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create policies for user_sessions
CREATE POLICY "Users can view own sessions" ON user_sessions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own sessions" ON user_sessions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own sessions" ON user_sessions
  FOR UPDATE USING (auth.uid() = user_id);
