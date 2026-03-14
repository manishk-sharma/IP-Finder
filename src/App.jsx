import React, { useState, useEffect } from 'react';
import { Search, MapPin, Globe, CreditCard, Clock, Map, Mail, Hash, Copy, Check, AlertCircle, Loader2 } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/800.css';

// Fix Leaflet marker icon issue in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom marker icon
const customIcon = new L.DivIcon({
  className: 'custom-marker',
  html: `
    <div class="relative flex items-center justify-center w-4 h-4">
      <div class="absolute w-10 h-10 marker-pulse rounded-full bg-[rgba(108,92,231,0.25)]"></div>
      <div class="w-4 h-4 bg-[#6c5ce7] rounded-full border-2 border-white shadow-[0_2px_8px_rgba(108,92,231,0.5)] z-10"></div>
    </div>
  `,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

// Component to dynamically update map view
function ChangeView({ center }) {
  const map = useMap();
  map.setView(center, 12);
  return null;
}

export default function App() {
  const [ipData, setIpData] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    // Generate background particles
    const newParticles = Array.from({ length: 30 }).map(() => ({
      id: Math.random(),
      size: Math.random() * 4 + 2,
      left: `${Math.random() * 100}%`,
      color: ['rgba(108,92,231,0.3)', 'rgba(168,85,247,0.2)', 'rgba(6,182,212,0.2)', 'rgba(236,72,153,0.15)'][Math.floor(Math.random() * 4)],
      duration: `${Math.random() * 15 + 10}s`,
      delay: `${Math.random() * 10}s`
    }));
    setParticles(newParticles);

    // Initial fetch
    fetchIpData('');
  }, []);

  const fetchIpData = async (query) => {
    setLoading(true);
    setError('');
    setIpData(null);

    try {
      const url = query
        ? `http://ip-api.com/json/${encodeURIComponent(query)}?fields=status,message,query,country,countryCode,region,regionName,city,zip,lat,lon,timezone,isp,org,as`
        : `http://ip-api.com/json/?fields=status,message,query,country,countryCode,region,regionName,city,zip,lat,lon,timezone,isp,org,as`;

      const res = await fetch(url);
      if (!res.ok) throw new Error('Network error');

      const data = await res.json();

      if (data.status === 'fail') {
        setError(data.message || 'Invalid IP address or domain.');
        return;
      }

      setIpData(data);
    } catch (err) {
      setError('Unable to fetch IP data. Please check your connection and try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchIpData(searchQuery.trim());
  };

  const copyToClipboard = () => {
    if (!ipData?.query) return;
    navigator.clipboard.writeText(ipData.query).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const InfoCard = ({ icon: Icon, title, value, colorClass }) => (
    <div className="glass-card glass-card-hover flex items-start gap-3.5 p-5 rounded-xl transition-all duration-300">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${colorClass}`}>
        <Icon size={20} />
      </div>
      <div className="flex flex-col gap-1 min-w-0">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          {title}
        </span>
        <span className="text-sm font-semibold text-[var(--text-primary)] break-words">
          {value || '—'}
        </span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen relative font-['Inter']">
      {/* Background Particles */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {particles.map((p) => (
          <div
            key={p.id}
            className="particle"
            style={{
              width: p.size,
              height: p.size,
              left: p.left,
              background: p.color,
              animationDuration: p.duration,
              animationDelay: p.delay
            }}
          />
        ))}
      </div>

      <div className="relative z-10 w-full max-w-4xl mx-auto px-6 py-16 flex flex-col items-center">
        
        {/* Header Content */}
        <div className="text-center mb-12 max-w-2xl relative">
          <div className="absolute top-[-150px] left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-[rgba(108,92,231,0.12)] rounded-full blur-3xl pointer-events-none -z-10"></div>
          
          <div className="inline-flex items-center gap-2 px-4 py-2 glass-pill rounded-full text-sm font-semibold text-[var(--accent-2)] mb-7 animate-fade-in-down">
            <Globe size={16} />
            <span>IP Finder</span>
          </div>
          
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-5 leading-tight animate-fade-in-down animation-delay-100">
            Discover Your <br />
            <span className="text-gradient">Digital Identity</span>
          </h1>
          
          <p className="text-base md:text-lg text-[var(--text-secondary)] leading-relaxed animate-fade-in-down animation-delay-200">
            Instantly find your public IP address, geolocation, ISP, timezone and more.
            Search any IP or domain to uncover its details.
          </p>
        </div>

        {/* Search Bar */}
        <div className="w-full max-w-3xl mb-10 animate-fade-in-up animation-delay-300">
          <form onSubmit={handleSearch} className="glass-card rounded-2xl p-2 flex items-center transition-all focus-within:border-[var(--accent-1)] focus-within:shadow-[0_0_30px_rgba(108,92,231,0.15)] group relative z-20">
            <div className="pl-4 pr-2 text-[var(--text-muted)] group-focus-within:text-[var(--accent-1)] transition-colors">
              <Search size={20} />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Enter an IP address or domain (leave empty for your IP)"
              className="flex-1 bg-transparent border-none outline-none text-[15px] text-[var(--text-primary)] px-2 py-3 placeholder:text-[var(--text-muted)] min-w-0"
              spellCheck="false"
            />
            <button 
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-3 ml-2 rounded-xl text-white font-semibold text-sm transition-all shadow-[0_4px_15px_rgba(108,92,231,0.2)] hover:shadow-[0_6px_25px_rgba(108,92,231,0.4)] hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed"
              style={{ background: 'var(--accent-gradient)' }}
            >
              <span className="hidden sm:inline">Locate</span>
              <Search size={16} className="sm:hidden" />
            </button>
          </form>

          {/* Quick Actions */}
          <div className="flex justify-center flex-wrap gap-2 mt-4 relative z-20">
            <button 
              onClick={() => { setSearchQuery(''); fetchIpData(''); }}
              className="glass-pill px-3.5 py-1.5 rounded-full text-xs font-medium text-[var(--text-secondary)] hover:text-white hover:border-[var(--border-hover)] hover:bg-[var(--bg-card-hover)] transition-all flex items-center gap-1.5"
            >
              <MapPin size={12} /> My IP
            </button>
            {['8.8.8.8', '1.1.1.1', '208.67.222.222'].map(ip => (
              <button 
                key={ip}
                onClick={() => { setSearchQuery(ip); fetchIpData(ip); }}
                className="glass-pill px-3.5 py-1.5 rounded-full text-xs font-medium text-[var(--text-secondary)] hover:text-white hover:border-[var(--border-hover)] hover:bg-[var(--bg-card-hover)] transition-all"
              >
                {ip === '8.8.8.8' ? 'Google DNS' : ip === '1.1.1.1' ? 'Cloudflare' : 'OpenDNS'}
              </button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-16 animate-fade-in">
            <div className="relative w-16 h-16 mb-4 flex items-center justify-center text-[var(--accent-1)]">
              <div className="absolute inset-0 rounded-full border-2 border-[var(--accent-1)] pulse-ring opacity-80" />
              <div className="absolute inset-0 rounded-full border-2 border-[var(--accent-1)] pulse-ring opacity-80" style={{ animationDelay: '0.6s' }} />
              <Search size={24} />
            </div>
            <p className="text-sm text-[var(--text-secondary)]">Tracing IP address...</p>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="w-full glass-card border-[rgba(239,68,68,0.3)] bg-[rgba(239,68,68,0.05)] rounded-xl p-6 flex flex-col items-center justify-center text-center animate-fade-in relative z-20">
            <AlertCircle size={32} className="text-red-500 mb-3" />
            <p className="text-red-400 font-medium">{error}</p>
          </div>
        )}

        {/* Results Container */}
        {ipData && !loading && !error && (
          <div className="w-full relative z-10 animate-fade-in-up">
            
            {/* Main IP Display */}
            <div className="glass-card rounded-2xl p-8 text-center mb-6 relative overflow-hidden group">
              <div className="absolute top-0 left-0 right-0 h-1 bg-[var(--accent-gradient)] opacity-80 group-hover:opacity-100 transition-opacity"></div>
              
              <div className="text-xs font-bold uppercase tracking-[0.15em] text-[var(--text-muted)] mb-3">
                IP Address
              </div>
              
              <div className="text-4xl md:text-5xl font-black tracking-tight text-gradient mb-5 word-break-all">
                {ipData.query}
              </div>
              
              <button 
                onClick={copyToClipboard}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  copied 
                    ? 'border border-green-500 text-green-400 bg-[rgba(16,185,129,0.1)]' 
                    : 'glass-pill text-[var(--text-secondary)] hover:text-white hover:bg-[var(--bg-card-hover)]'
                }`}
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? 'Copied to clipboard' : 'Copy Address'}</span>
              </button>
            </div>

            {/* Info Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <InfoCard 
                icon={MapPin} title="Location" value={ipData.city} 
                colorClass="bg-[rgba(108,92,231,0.15)] text-[#6c5ce7]" 
              />
              <InfoCard 
                icon={Map} title="Region" value={ipData.regionName || ipData.region} 
                colorClass="bg-[rgba(168,85,247,0.15)] text-[#a855f7]" 
              />
              <InfoCard 
                icon={Globe} title="Country" value={`${ipData.country || ''} ${ipData.countryCode ? `(${ipData.countryCode})` : ''}`} 
                colorClass="bg-[rgba(6,182,212,0.15)] text-[#06b6d4]" 
              />
              <InfoCard 
                icon={CreditCard} title="ISP / Org" value={ipData.isp || ipData.org} 
                colorClass="bg-[rgba(16,185,129,0.15)] text-[#10b981]" 
              />
              <InfoCard 
                icon={Clock} title="Timezone" value={ipData.timezone} 
                colorClass="bg-[rgba(245,158,11,0.15)] text-[#f59e0b]" 
              />
              <InfoCard 
                icon={MapPin} title="Coordinates" value={(ipData.lat && ipData.lon) ? `${ipData.lat.toFixed(4)}, ${ipData.lon.toFixed(4)}` : null} 
                colorClass="bg-[rgba(239,68,68,0.15)] text-[#ef4444]" 
              />
              <InfoCard 
                icon={Mail} title="Postal Code" value={ipData.zip} 
                colorClass="bg-[rgba(236,72,153,0.15)] text-[#ec4899]" 
              />
              <InfoCard 
                icon={Hash} title="AS Number" value={ipData.as} 
                colorClass="bg-[rgba(99,102,241,0.15)] text-[#6366f1]" 
              />
            </div>

            {/* Map Area */}
            {ipData.lat && ipData.lon && (
              <div className="glass-card rounded-2xl overflow-hidden animate-fade-in-up animation-delay-200">
                <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center gap-2">
                  <Map className="text-[var(--accent-2)]" size={18} />
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">Geolocation Map</h2>
                </div>
                <div className="h-[350px] md:h-[450px] w-full relative z-0">
                  <MapContainer 
                    center={[ipData.lat, ipData.lon]} 
                    zoom={12} 
                    scrollWheelZoom={true} 
                    style={{ height: '100%', width: '100%' }}
                    className="z-0"
                  >
                    <ChangeView center={[ipData.lat, ipData.lon]} />
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <Marker position={[ipData.lat, ipData.lon]} icon={customIcon}>
                      <Popup>
                        <div className="text-center">
                          <strong>{ipData.city || 'Unknown'}, {ipData.country || 'Unknown'}</strong><br/>
                          Lat: {ipData.lat.toFixed(4)}<br/>Lon: {ipData.lon.toFixed(4)}
                        </div>
                      </Popup>
                    </Marker>
                  </MapContainer>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="w-full text-center py-8 text-[13px] text-[var(--text-muted)] border-t border-[var(--border-subtle)] mt-12 relative z-10 bg-[var(--bg-primary)]">
        Built with <span className="text-red-500">❤️</span> using React • Powered by <a href="https://ip-api.com" target="_blank" rel="noopener noreferrer" className="text-[var(--accent-3)] hover:underline">ip-api.com</a>
      </footer>

      {/* Basic tailwind overrides for custom animations */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fade-in-down {
          0% { opacity: 0; transform: translateY(-15px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes fade-in-up {
          0% { opacity: 0; transform: translateY(20px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes fade-in {
          0% { opacity: 0; }
          100% { opacity: 1; }
        }
        .animate-fade-in-down { animation: fade-in-down 0.6s ease-out forwards; }
        .animate-fade-in-up { animation: fade-in-up 0.6s ease-out forwards; }
        .animate-fade-in { animation: fade-in 0.4s ease-out forwards; }
        .animation-delay-100 { animation-delay: 0.1s; }
        .animation-delay-200 { animation-delay: 0.2s; }
        .animation-delay-300 { animation-delay: 0.3s; }
      `}} />
    </div>
  );
}
