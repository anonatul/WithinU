import { GEO_STATES } from './hooks/useGeoGate';
import { useEffect, useState, useCallback } from 'react';
import useGeoGate from './hooks/useGeoGate';
import useSocket from './hooks/useSocket';
import GeoGate from './components/GeoGate';
import Rooms from './components/Rooms'

function App() {
  const [token, setToken] = useState(() => {
    const raw = localStorage.getItem("token");
    if (!raw) return null;
    // Fix legacy bug: old code used JSON.stringify which wraps in extra quotes
    if (raw.startsWith('"') && raw.endsWith('"')) {
      const cleaned = raw.slice(1, -1);
      localStorage.setItem("token", cleaned);
      return cleaned;
    }
    return raw;
  });

  // Keep localStorage in sync with token state
  useEffect(() => {
    if (token) {
      localStorage.setItem("token", token);
    } else {
      localStorage.removeItem("token");
    }
  }, [token]);

  const { geoState, setGeoState, verifyGeo, submitUsername } = useGeoGate(token, setToken);
  const { socket, connected } = useSocket(geoState === GEO_STATES.VERIFIED ? token : null);

  const handleUnauthorized = useCallback(() => {
    setToken(null);
    setGeoState(GEO_STATES.IDLE);
  }, [setGeoState]);

  if (geoState !== GEO_STATES.VERIFIED) {
    return (
      <div className="min-h-screen bg-crust flex items-center justify-center p-4">
        <GeoGate
          geoState={geoState}
          verifyGeo={verifyGeo}
          submitUsername={(name) => submitUsername(token, name)}
        />
      </div>
    )
  }

  return (
    <Rooms
      token={token}
      socket={socket}
      connected={connected}
      onUnauthorized={handleUnauthorized}
    />
  )
}

export default App;