import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc, updateDoc, deleteDoc, onSnapshot, collection, addDoc, query } from 'firebase/firestore';

const firebaseConfig = JSON.parse(__firebase_config);
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';

const STATUSES = ['Ide', 'Draft', 'Dijadwalkan', 'Diterbitkan'];
const PLATFORMS = ['Instagram', 'TikTok', 'YouTube', 'Twitter/X', 'Blog'];

const PlusIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>);
const LayoutGridIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>);
const CalendarIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>);
const LightbulbIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>);
const ChartBarIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>);
const DashboardIcon = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>);

export default function App() {
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [user, setUser] = useState(null);
  const [contents, setContents] = useState([]);
  const [ideas, setIdeas] = useState([]);
  const [followers, setFollowers] = useState({ Instagram: 0, TikTok: 0, YouTube: 0, 'Twitter/X': 0, Blog: 0 });

  useEffect(() => {
    const initAuth = async () => {
      if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
        // Handle custom tokens if necessary
      } else {
        await signInAnonymously(auth);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;

    const userId = user.uid;
    const contentsRef = collection(db, 'artifacts', appId, 'users', userId, 'contents');
    const ideasRef = collection(db, 'artifacts', appId, 'users', userId, 'ideas');
    const statsRef = doc(db, 'artifacts', appId, 'users', userId, 'settings', 'followers');

    const unsubContents = onSnapshot(query(contentsRef), (snapshot) => {
      setContents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (err) => console.error("Error fetching contents:", err));

    const unsubIdeas = onSnapshot(query(ideasRef), (snapshot) => {
      setIdeas(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (err) => console.error("Error fetching ideas:", err));

    const unsubStats = onSnapshot(statsRef, (docSnap) => {
      if (docSnap.exists()) {
        setFollowers(docSnap.data());
      }
    }, (err) => console.error("Error fetching stats:", err));

    return () => {
      unsubContents();
      unsubIdeas();
      unsubStats();
    };
  }, [user]);

  const addContent = async (item) => {
    const contentsRef = collection(db, 'artifacts', appId, 'users', user.uid, 'contents');
    await addDoc(contentsRef, item);
  };

  const deleteContent = async (id) => {
    const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'contents', id);
    await deleteDoc(docRef);
  };

  const updateIdea = async (ideaList) => {
    // For simplicity in bank idea, we can save it as one document or individual docs. 
    // Here we'll map existing items logic.
    // For this example, let's keep the existing "IdeaBank" local state logic 
    // but update the individual docs.
  };

  const addIdea = async (text) => {
    const ideasRef = collection(db, 'artifacts', appId, 'users', user.uid, 'ideas');
    await addDoc(ideasRef, { title: text, createdAt: Date.now() });
  };

  const deleteIdea = async (id) => {
    const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'ideas', id);
    await deleteDoc(docRef);
  };

  const updateFollowers = async (newFollowers) => {
    const statsRef = doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'followers');
    await setDoc(statsRef, newFollowers, { merge: true });
  };

  const NavItem = ({ name, icon: Icon }) => (
    <button 
      onClick={() => setActiveTab(name)}
      className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeTab === name ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'}`}
    >
      <Icon />
      <span className="font-medium">{name}</span>
    </button>
  );

  const Dashboard = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Dashboard</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-sm text-slate-500">Total Konten</p>
          <h3 className="text-3xl font-bold text-indigo-600 mt-1">{contents.length}</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-sm text-slate-500">Ide di Bank</p>
          <h3 className="text-3xl font-bold text-emerald-600 mt-1">{ideas.length}</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-sm text-slate-500">Total Followers</p>
          <h3 className="text-3xl font-bold text-blue-600 mt-1">
            {Object.values(followers).reduce((a, b) => a + b, 0).toLocaleString()}
          </h3>
        </div>
      </div>
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h4 className="font-semibold text-slate-800 mb-4">Aktivitas Terbaru</h4>
        {contents.length === 0 ? <p className="text-slate-400">Belum ada konten.</p> : (
          <div className="space-y-3">
            {contents.slice(-3).reverse().map(c => (
              <div key={c.id} className="flex items-center justify-between p-3 border-b border-slate-50">
                <span className="font-medium text-slate-700">{c.title}</span>
                <span className={`px-2 py-1 rounded text-xs ${c.status === 'Diterbitkan' ? 'bg-green-100 text-green-700' : 'bg-slate-100'}`}>{c.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const CalendarView = () => {
    const today = new Date();
    const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1).getDay();
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

    return (
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h2 className="text-xl font-bold mb-6">Kalender {today.toLocaleString('id-ID', { month: 'long', year: 'numeric' })}</h2>
        <div className="grid grid-cols-7 gap-2 text-center text-xs text-slate-500 font-bold mb-2">
          {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map(d => <div key={d}>{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-2">
          {Array(firstDay).fill(null).map((_, i) => <div key={`empty-${i}`} className="h-24 bg-slate-50 rounded-lg"></div>)}
          {days.map(day => {
            const dayContent = contents.filter(c => c.date && new Date(c.date).getDate() === day && new Date(c.date).getMonth() === today.getMonth());
            return (
              <div key={day} className="h-24 border border-slate-100 rounded-lg p-2 overflow-hidden hover:bg-slate-50">
                <span className="text-sm font-bold text-slate-400">{day}</span>
                {dayContent.map(c => (
                  <div key={c.id} className="text-[10px] bg-indigo-50 text-indigo-700 p-1 mt-1 truncate rounded">
                    {c.title}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const IdeaBank = () => {
    const [newIdea, setNewIdea] = useState('');
    return (
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4">
        <h2 className="text-xl font-bold">Bank Ide</h2>
        <div className="flex gap-2">
          <input 
            value={newIdea} onChange={(e) => setNewIdea(e.target.value)}
            className="flex-1 border rounded-lg p-2 focus:ring-2 focus:ring-indigo-500"
            placeholder="Tulis ide konten..."
          />
          <button onClick={() => { if(newIdea) { addIdea(newIdea); setNewIdea(''); } }} className="bg-indigo-600 text-white px-4 py-2 rounded-lg">Tambah</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {ideas.map(idea => (
            <div key={idea.id} className="p-4 border rounded-xl bg-slate-50 flex justify-between items-center">
              <span>{idea.title}</span>
              <button onClick={() => deleteIdea(idea.id)} className="text-red-400 hover:text-red-600">Hapus</button>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const StatsView = () => (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-8">
      <h2 className="text-xl font-bold">Pertumbuhan Pengikut</h2>
      <div className="flex items-end justify-between h-64 gap-4 px-4">
        {Object.entries(followers).map(([platform, count]) => (
          <div key={platform} className="flex flex-col items-center flex-1">
            <div className="w-full bg-indigo-100 rounded-t-lg relative group transition-all" style={{ height: `${(Math.max(count, 100) / 1500) * 100}%` }}>
              <span className="absolute -top-8 left-0 w-full text-center text-xs font-bold">{count}</span>
            </div>
            <span className="text-xs font-medium text-slate-500 mt-2">{platform}</span>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-4">
        {PLATFORMS.map(p => (
          <div key={p} className="p-3 border rounded-lg flex justify-between">
            <span className="text-sm font-medium">{p}</span>
            <input 
              type="number" className="w-20 border rounded px-2"
              value={followers[p] || 0}
              onChange={(e) => updateFollowers({...followers, [p]: parseInt(e.target.value) || 0})}
            />
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      <aside className="w-full lg:w-64 bg-white border-r p-6 flex flex-col gap-2">
        <h1 className="text-xl font-bold text-indigo-600 mb-8 px-2">ContentPlanner</h1>
        <NavItem name="Dashboard" icon={DashboardIcon} />
        <NavItem name="Planner" icon={LayoutGridIcon} />
        <NavItem name="Kalender" icon={CalendarIcon} />
        <NavItem name="Bank Ide" icon={LightbulbIcon} />
        <NavItem name="Statistik" icon={ChartBarIcon} />
      </aside>

      <main className="flex-1 p-6 md:p-10 overflow-auto">
        {activeTab === 'Dashboard' && <Dashboard />}
        {activeTab === 'Planner' && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-slate-800">Planner</h2>
            <p className="text-slate-500">Kelola status konten Anda (Data sinkron di cloud).</p>
          </div>
        )}
        {activeTab === 'Kalender' && <CalendarView />}
        {activeTab === 'Bank Ide' && <IdeaBank />}
        {activeTab === 'Statistik' && <StatsView />}
      </main>
    </div>
  );
}