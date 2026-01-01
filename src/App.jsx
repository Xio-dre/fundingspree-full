import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, ChevronRight, Menu, X, CheckCircle, Lock, 
  Building2, Smartphone, FileText, TrendingUp, MapPin, 
  MessageCircle, Phone, Upload, LogOut, User
} from 'lucide-react';

/* --- API CONFIG --- */
const API_URL = "https://fundingspree-backend.onrender.com/api";

/* --- AUTH COMPONENTS --- */

const AuthForms = ({ onLogin }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({
    name: '', email: '', mobile: '', pan: '', aadhaar: '', password: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    
    const endpoint = isRegister ? '/register' : '/login';
    
    try {
      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error);

      if (isRegister) {
        setMessage("Registration Successful! Please Login.");
        setIsRegister(false);
      } else {
        localStorage.setItem('token', data.token);
        onLogin();
      }
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md">
        <div className="text-center mb-6">
          <TrendingUp className="mx-auto text-emerald-600 mb-2" size={40} />
          <h2 className="text-2xl font-bold text-slate-900">{isRegister ? "Create Account" : "Secure Login"}</h2>
          <p className="text-slate-500 text-sm">FundingSpree Secure Portal</p>
        </div>

        {message && (
          <div className={`p-3 rounded-lg text-sm mb-4 text-center font-bold ${message.includes('Success') ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <>
              <input required type="text" placeholder="Full Name" className="w-full p-3 border rounded-lg" onChange={e => setFormData({...formData, name: e.target.value})} />
              <input required type="text" placeholder="PAN Number" className="w-full p-3 border rounded-lg" onChange={e => setFormData({...formData, pan: e.target.value})} />
              <input required type="text" placeholder="Aadhaar Number" className="w-full p-3 border rounded-lg" onChange={e => setFormData({...formData, aadhaar: e.target.value})} />
              <input required type="text" placeholder="Mobile" className="w-full p-3 border rounded-lg" onChange={e => setFormData({...formData, mobile: e.target.value})} />
            </>
          )}
          <input required type="email" placeholder="Email Address" className="w-full p-3 border rounded-lg" onChange={e => setFormData({...formData, email: e.target.value})} />
          <input required type="password" placeholder="Password" className="w-full p-3 border rounded-lg" onChange={e => setFormData({...formData, password: e.target.value})} />
          
          <button disabled={loading} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-lg font-bold transition">
            {loading ? "Processing..." : (isRegister ? "Register" : "Login")}
          </button>
        </form>

        <p className="text-center mt-6 text-sm text-slate-600">
          {isRegister ? "Already have an account?" : "New to FundingSpree?"}
          <button onClick={() => setIsRegister(!isRegister)} className="ml-2 text-emerald-600 font-bold hover:underline">
            {isRegister ? "Login" : "Register Now"}
          </button>
        </p>
        <button onClick={() => window.location.href='/'} className="block w-full text-center mt-4 text-xs text-slate-400 hover:text-slate-600">Back to Home</button>
      </div>
    </div>
  );
};

/* --- DASHBOARD COMPONENT --- */

const Dashboard = ({ onLogout }) => {
  const [user, setUser] = useState(null);
  const [file, setFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState('');

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/me`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        setUser(await res.json());
      } else {
        onLogout();
      }
    };
    fetchUser();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    
    const formData = new FormData();
    formData.append('document', file);

    const token = localStorage.getItem('token');
    const res = await fetch(`${API_URL}/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData
    });

    if (res.ok) {
      setUploadStatus("✅ Document Uploaded Successfully!");
      // Refresh user to see new doc
      const userRes = await fetch(`${API_URL}/me`, { headers: { Authorization: `Bearer ${token}` } });
      setUser(await userRes.json());
    } else {
      setUploadStatus("❌ Upload Failed");
    }
  };

  if (!user) return <div className="text-center p-20">Loading Dashboard...</div>;

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-slate-900 text-white p-4 shadow-lg flex justify-between items-center">
        <div className="flex items-center gap-2 text-xl font-bold text-emerald-400">
          <ShieldCheck /> FundingSpree Dashboard
        </div>
        <button onClick={onLogout} className="flex items-center gap-2 bg-red-600 hover:bg-red-700 px-4 py-2 rounded text-sm font-bold">
          <LogOut size={16} /> Logout
        </button>
      </nav>

      <div className="max-w-6xl mx-auto p-8 grid md:grid-cols-3 gap-8">
        {/* Profile Card */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-4 mb-6">
            <div className="bg-slate-100 p-4 rounded-full"><User size={32} className="text-slate-600"/></div>
            <div>
              <h2 className="text-xl font-bold text-slate-800">{user.name}</h2>
              <p className="text-slate-500 text-sm">{user.email}</p>
            </div>
          </div>
          <div className="space-y-3 text-sm text-slate-600">
            <p><strong>Mobile:</strong> {user.mobile}</p>
            <p><strong>PAN:</strong> {user.pan}</p>
            <p><strong>Status:</strong> <span className="text-emerald-600 font-bold">Verified</span></p>
          </div>
        </div>

        {/* Action Area */}
        <div className="md:col-span-2 space-y-8">
          {/* Loan Application */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><FileText className="text-emerald-500"/> Submit Documents</h3>
            <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg mb-6">
              <p className="text-sm text-blue-800">Please upload your Aadhar Card, PAN Card, or Bank Statement (PDF/JPG).</p>
            </div>
            
            <form onSubmit={handleUpload} className="flex gap-4 items-center">
              <input type="file" onChange={e => setFile(e.target.files[0])} className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"/>
              <button type="submit" className="bg-slate-900 text-white px-6 py-2 rounded-lg font-bold hover:bg-slate-800 flex items-center gap-2">
                <Upload size={16} /> Upload
              </button>
            </form>
            {uploadStatus && <p className="mt-4 font-bold text-sm">{uploadStatus}</p>}
          </div>

          {/* Uploaded History */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold mb-4">Your Documents</h3>
            {user.documents.length === 0 ? (
              <p className="text-slate-400 italic">No documents uploaded yet.</p>
            ) : (
              <ul className="space-y-2">
                {user.documents.map((doc, i) => (
                  <li key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded border border-slate-100">
                    <span className="text-sm font-medium text-slate-700">{doc.filename}</span>
                    <span className="text-xs text-slate-400">{new Date(doc.date).toLocaleDateString()}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* --- MAIN APP --- */
// (This is your original Home Page code, wrapped in a component)
const HomePage = ({ onLoginClick }) => {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <nav className="w-full bg-slate-900 text-white p-4 sticky top-0 z-50 shadow-lg">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="text-2xl font-bold tracking-tight text-emerald-400 cursor-pointer">FundingSpree</div>
          <div className="flex space-x-6">
            <button className="hover:text-emerald-400">Home</button>
            <button onClick={onLoginClick} className="flex items-center gap-2 bg-emerald-600 px-4 py-2 rounded-lg font-medium hover:bg-emerald-700 transition">
              <Lock size={16} /> Login / Register
            </button>
          </div>
        </div>
      </nav>
      {/* Hero Section */}
      <section className="bg-slate-900 text-white pb-20 pt-10 px-4">
        <div className="max-w-6xl mx-auto text-center py-20">
           <h1 className="text-5xl font-extrabold mb-6">Finance your future <span className="text-emerald-400">securely.</span></h1>
           <p className="text-xl text-slate-400 mb-8">Join thousands of Indians who trust FundingSpree.</p>
           <button onClick={onLoginClick} className="bg-emerald-500 hover:bg-emerald-400 text-slate-900 px-8 py-3 rounded-lg font-bold text-lg shadow-lg">Get Started</button>
        </div>
      </section>
      {/* Footer */}
      <footer className="bg-slate-950 text-slate-400 py-8 text-center border-t border-slate-800">
        <p>© 2025 FundingSpree. All rights reserved.</p>
      </footer>
    </div>
  );
};

function App() {
  const [view, setView] = useState('home'); // home, auth, dashboard

  useEffect(() => {
    // Check if already logged in
    const token = localStorage.getItem('token');
    if (token) setView('dashboard');
  }, []);

  const handleLoginSuccess = () => setView('dashboard');
  const handleLogout = () => {
    localStorage.removeItem('token');
    setView('home');
  };

  return (
    <>
      {view === 'home' && <HomePage onLoginClick={() => setView('auth')} />}
      {view === 'auth' && <AuthForms onLogin={handleLoginSuccess} />}
      {view === 'dashboard' && <Dashboard onLogout={handleLogout} />}
    </>
  );
}

export default App;