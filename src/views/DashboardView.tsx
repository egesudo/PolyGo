import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import { 
  Globe, 
  Settings, 
  BookOpen, 
  Coins, 
  Timer, 
  Award, 
  Target, 
  Calendar, 
  TrendingUp, 
  Clock, 
  FileText,
  BarChart3,
  Zap,
  Star,
  MessageSquare
} from 'lucide-react';
import { supabase } from '../supabaseClient';
import { View } from '../types';

export default function DashboardView({ session, navigate, userState, setUserState }: { session: any, navigate: (v: View) => void, userState: any, setUserState: any }) {
  const user = session?.user;
  const fullName = user?.user_metadata?.full_name || 'Language Learner';
  const email = user?.email;

  const [goals, setGoals] = useState<any[]>([]);
  const [lessons, setLessons] = useState<any[]>([]);
  const [testResults, setTestResults] = useState<any[]>([]);
  const [missions, setMissions] = useState<any[]>([]);
  const [retrievalSessions, setRetrievalSessions] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);

  const fetchDashboardData = useCallback(async () => {
    if (!user?.id) return;
    
    setErrorStatus(null);
    // Check cache for instant display
    try {
      const cached = localStorage.getItem(`dashboard_cache_${user.id}`);
      if (cached) {
        const parsed = JSON.parse(cached);
        setGoals(parsed.goals || []);
        setLessons(parsed.lessons || []);
        setTestResults(parsed.testResults || []);
        setProfile(parsed.profile || null);
        setLoading(false); 
      }
    } catch(e) {
      console.warn("Cache read failed", e);
    }

    try {
      const fetchActions = [
        supabase.from('learning_goals').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
        supabase.from('lessons').select('*').eq('user_id', user.id).order('scheduled_at', { ascending: true }),
        supabase.from('test_results').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(5),
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase.from('mission_logs').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(5),
        supabase.from('retrieval_sessions').select('*, retrieval_scenarios(*)').eq('user_id', user.id).order('created_at', { ascending: false }).limit(5)
      ];

      const results = await Promise.all(fetchActions);
      
      const [goalsRes, lessonsRes, testRes, profileRes, missionsRes, retrievalRes] = results;

      if (goalsRes.data) setGoals(goalsRes.data);
      if (lessonsRes.data) setLessons(lessonsRes.data);
      if (testRes.data) setTestResults(testRes.data);
      if (profileRes.data) setProfile(profileRes.data);
      if (missionsRes.data) setMissions(missionsRes.data);
      if (retrievalRes.data) setRetrievalSessions(retrievalRes.data);

      if (!goalsRes.data && !lessonsRes.data && !testRes.data) {
        setErrorStatus("Failed to load some dashboard data. Please check your connection.");
      }

      // Save to cache
      localStorage.setItem(`dashboard_cache_${user.id}`, JSON.stringify({
        goals: goalsRes.data || [],
        lessons: lessonsRes.data || [],
        testResults: testRes.data || [],
        profile: profileRes.data || null
      }));

    } catch (err) {
      console.error("Critical error fetching dashboard data:", err);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const addGoal = async () => {
    const title = prompt("Enter goal title:");
    if (!title) return;
    
    const { error } = await supabase
      .from('learning_goals')
      .insert([{ 
        user_id: user.id, 
        title, 
        category: 'General', 
        target: 'New Milestone',
        progress: 0 
      }]);
    
    if (error) alert(error.message);
    else fetchDashboardData();
  };

  const updateGoalProgress = async (id: string, currentProgress: number) => {
    const newProgress = Math.min(100, currentProgress + 10);
    const { error } = await supabase
      .from('learning_goals')
      .update({ progress: newProgress })
      .eq('id', id);
    
    if (error) alert(error.message);
    else fetchDashboardData();
  };

  const deleteGoal = async (id: string) => {
    if (!confirm("Delete this goal?")) return;
    const { error } = await supabase.from('learning_goals').delete().eq('id', id);
    if (error) alert(error.message);
    else fetchDashboardData();
  };

  const completedLessons = lessons.filter(l => l.status === 'completed');
  const upcomingLessons = lessons.filter(l => l.status === 'upcoming');
  const totalHours = completedLessons.reduce((acc, curr) => acc + Number(curr.duration_hours), 0);

    const stats = [
      { label: 'Lessons Completed', value: completedLessons.length.toString(), icon: <BookOpen className="text-blue-600" />, color: 'bg-blue-50' },
      { label: 'TOTAL XP', value: profile?.xp?.toString() || '0', icon: <Zap className="text-game-pink" />, color: 'bg-game-purple/10' },
      { label: 'Current Level', value: `LVL ${profile?.level || 1}`, icon: <Award className="text-amber-600" />, color: 'bg-amber-50' },
      { label: 'Tokens Balance', value: profile?.tokens?.toString() || '50', icon: <Coins className="text-yellow-600" />, color: 'bg-yellow-50' },
    ];

  if (loading && !goals.length) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        {errorStatus && (
          <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center justify-between text-rose-600 font-bold text-sm">
            <p>{errorStatus}</p>
            <button onClick={() => fetchDashboardData()} className="bg-rose-600 text-white px-4 py-2 rounded-xl hover:bg-rose-700 transition">Retry</button>
          </div>
        )}
        <div className="h-64 bg-slate-50 rounded-[40px] border border-slate-100 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1,2,3,4].map(i => (
            <div key={i} className="h-40 bg-slate-50 rounded-3xl border border-slate-100 animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 h-96 bg-slate-50 rounded-[40px] border border-slate-100 animate-pulse" />
          <div className="h-96 bg-slate-50 rounded-[40px] border border-slate-100 animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12"
    >
      <div className="bg-white rounded-[40px] border border-slate-100 p-8 md:p-12 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-bl-[120px] -mr-32 -mt-32 pointer-events-none"></div>
        
        <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
          <div className="w-32 h-32 rounded-3xl bg-primary flex items-center justify-center text-white text-5xl font-black shadow-2xl shadow-blue-200">
            {fullName[0].toUpperCase()}
          </div>
          <div className="text-center md:text-left space-y-2">
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">Welcome back, {fullName}!</h1>
            <p className="text-slate-500 font-medium flex items-center justify-center md:justify-start gap-2">
              <Globe size={16} />
              {email} • {userState.subscription ? `${userState.subscription} Plan` : 'Freemium Member'}
            </p>
            <div className="flex flex-wrap justify-center md:justify-start gap-3 pt-4">
              {!userState.subscription && (
                <button 
                  onClick={() => navigate('pricing')}
                  className="bg-accent text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:opacity-90 transition-all flex items-center gap-2"
                >
                  <Zap size={16} />
                  Upgrade to Membership
                </button>
              )}
              <button className="bg-slate-900 text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-primary transition-all flex items-center gap-2">
                <Settings size={16} />
                Edit Profile
              </button>
              <button onClick={() => navigate('practice-tests')} className="bg-white text-primary border border-primary px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-blue-50 transition-all flex items-center gap-2">
                <FileText size={16} />
                Practice Center
              </button>
              <button onClick={() => navigate('vocabulary')} className="bg-white text-emerald-600 border border-emerald-600 px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-emerald-50 transition-all flex items-center gap-2">
                <BookOpen size={16} />
                Word Library
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all group"
          >
            <div className={`w-12 h-12 ${stat.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
              {stat.icon}
            </div>
            <div className="text-3xl font-black text-slate-900 mb-1">{stat.value}</div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
              <Target className="text-primary" />
              My Learning Goals
            </h2>
            <button onClick={addGoal} className="text-sm font-bold text-primary hover:underline">+ Add New Goal</button>
          </div>
          
          <div className="grid grid-cols-1 gap-6">
            {goals.length === 0 && (
              <div className="bg-white p-12 rounded-3xl border border-dashed border-slate-200 text-center text-slate-400 font-medium">
                No goals yet. Start by adding one!
              </div>
            )}
            {goals.map((goal, i) => (
              <div key={goal.id} className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6 group relative">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-black text-primary bg-blue-50 px-2 py-1 rounded-md uppercase tracking-wider mb-2 inline-block">
                      {goal.category}
                    </span>
                    <h3 className="text-xl font-bold text-slate-900">{goal.title}</h3>
                    <p className="text-sm text-slate-400 font-medium">Target: {goal.target}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className="text-2xl font-black text-primary">{goal.progress}%</div>
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => updateGoalProgress(goal.id, goal.progress)} className="text-[10px] font-bold text-emerald-600 hover:underline">Update</button>
                      <button onClick={() => deleteGoal(goal.id)} className="text-[10px] font-bold text-rose-600 hover:underline">Delete</button>
                    </div>
                  </div>
                </div>
                <div className="h-3 bg-slate-50 rounded-full overflow-hidden border border-slate-100">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${goal.progress}%` }}
                    transition={{ duration: 1, delay: 0.5 }}
                    className="h-full bg-primary rounded-full shadow-[0_0_15px_rgba(37,99,235,0.3)]"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-12">
          <div className="space-y-6">
            <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
              <Coins className="text-yellow-500" />
              Token Economy
            </h2>
            <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-8 rounded-3xl space-y-6 text-white border border-white/10 shadow-2xl shadow-slate-200">
              <div className="flex items-center justify-between">
                <div>
                   <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Available Tokens</div>
                   <div className="text-4xl font-black text-yellow-400">{userState.tokens}</div>
                </div>
                <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-yellow-400">
                  <Coins size={28} />
                </div>
              </div>
              
              <div className="space-y-3 pt-4">
                <div className="flex items-center justify-between text-sm p-4 bg-white/5 rounded-2xl border border-white/5">
                   <span className="text-slate-300 font-medium">Referrals</span>
                   <span className="text-white font-bold">0 / ∞</span>
                </div>
                <div className="flex items-center justify-between text-sm p-4 bg-white/5 rounded-2xl border border-white/5">
                   <span className="text-slate-300 font-medium">Reward for next referral</span>
                   <span className="text-yellow-400 font-bold">100 Tokens</span>
                </div>
              </div>

              <button className="w-full py-4 bg-yellow-400 text-slate-900 rounded-2xl font-black shadow-lg shadow-yellow-400/20 active:scale-95 transition-all text-sm">
                Copy Referral Link
              </button>
            </div>
          </div>

          <div className="space-y-6">
            <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
              <TrendingUp className="text-emerald-500" />
              My Progress
            </h2>
            <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
              <div className="aspect-square bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-center p-6">
                <TrendingUp size={48} className="text-slate-300 mb-4" />
                <p className="text-sm font-bold text-slate-400">Activity Chart Placeholder</p>
                <p className="text-xs text-slate-300 mt-2">Complete 3 more lessons to unlock detailed analytics.</p>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500 font-medium">Weekly Goal</span>
                  <span className="text-slate-900 font-bold">4/5 Lessons</span>
                </div>
                <div className="h-2 bg-slate-50 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 w-[80%]" />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
              <Calendar className="text-amber-500" />
              Upcoming Lessons
            </h2>
            <div className="space-y-4">
              {upcomingLessons.length === 0 && (
                <div className="text-center py-8 text-slate-400 text-sm font-medium border-2 border-dashed border-slate-100 rounded-2xl">
                  No upcoming lessons.
                </div>
              )}
              {upcomingLessons.map((lesson, i) => (
                <div key={lesson.id} role="button" tabIndex={0} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 hover:border-primary transition-colors group">
                  <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-primary group-hover:bg-blue-50">
                    <Clock size={20} />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900">{lesson.tutor_name}</div>
                    <div className="text-xs text-slate-500">{new Date(lesson.scheduled_at).toLocaleString([], { weekday: 'long', hour: '2-digit', minute: '2-digit' })}</div>
                    <div className="text-[10px] font-black text-primary uppercase mt-1">{lesson.lesson_type}</div>
                  </div>
                </div>
              ))}
              <button onClick={() => navigate('browse')} className="w-full py-4 rounded-2xl border-2 border-dashed border-slate-200 text-slate-400 font-bold text-sm hover:border-primary hover:text-primary transition-all">
                Book Another Lesson
              </button>
            </div>
          </div>

          <div className="space-y-6">
            <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
              <Star className="text-game-pink" />
              Recent AI Missions
            </h2>
            <div className="space-y-4">
              {missions.length === 0 && retrievalSessions.length === 0 && (
                <div className="text-center py-8 text-slate-400 text-sm font-medium border-2 border-dashed border-slate-100 rounded-2xl">
                  No missions or retrieval sessions yet.
                </div>
              )}
              
              {/* Mission Logs */}
              {missions.map((mission) => (
                <div key={mission.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between group">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-game-purple">
                      <Target size={18} />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">{mission.mission_title}</div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Mission • {new Date(mission.created_at).toLocaleDateString()}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-black text-game-purple">+{mission.xp_earned} XP</div>
                  </div>
                </div>
              ))}

              {/* Retrieval Sessions */}
              {retrievalSessions.map((retrieval) => (
                <div key={retrieval.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between group">
                   <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-primary">
                      <MessageSquare size={18} />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">{retrieval.retrieval_scenarios?.title || 'Retrieval Session'}</div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Retrieval • {new Date(retrieval.created_at).toLocaleDateString()}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-xs font-bold uppercase ${retrieval.status === 'completed' ? 'text-emerald-500' : 'text-amber-500'}`}>
                      {retrieval.status}
                    </div>
                    {retrieval.status === 'completed' && <div className="text-[10px] font-black text-slate-400">+25 XP</div>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
              <BarChart3 className="text-primary" />
              Recent Test Results
            </h2>
            <div className="space-y-4">
               {/* Note: In a real app we'd use icons for test results, for now we assume they are passed/available or empty */}
               {testResults.length === 0 && (
                <div className="text-center py-8 text-slate-400 text-sm font-medium border-2 border-dashed border-slate-100 rounded-2xl">
                  No tests taken yet.
                </div>
              )}
              {testResults.map((result, i) => (
                <div key={result.id} role="button" tabIndex={0} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between hover:border-primary transition-colors group">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-primary group-hover:bg-blue-50">
                      <FileText size={18} />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">{result.test_name}</div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{result.difficulty} • {new Date(result.created_at).toLocaleDateString()}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-lg font-black ${result.success_rate >= 80 ? 'text-emerald-500' : result.success_rate >= 50 ? 'text-amber-500' : 'text-rose-500'}`}>
                      {result.success_rate}%
                    </div>
                  </div>
                </div>
              ))}
              <button onClick={() => navigate('practice-tests')} className="w-full py-4 rounded-2xl border-2 border-dashed border-slate-200 text-slate-400 font-bold text-sm hover:border-primary hover:text-primary transition-all">
                Take a New Test
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
