import { GEO_STATES } from './hooks/useGeoGate';
import { useEffect, useState } from 'react';
import useGeoGate from './hooks/useGeoGate';
import useSocket from './hooks/useSocket';
import GeoGate from './components/GeoGate';
import Rooms from './components/Rooms'

function App() {
  const [token, setToken] = useState(() => {
    const savedToken = localStorage.getItem("token");
    return savedToken ? JSON.parse(savedToken) : null;
  });

  useEffect(() => {
    if (token) {
      localStorage.setItem("token", JSON.stringify(token));
    } else {
      localStorage.removeItem("token")
    }
  }, [token]);

  const { geoState, setGeoState, verifyGeo, submitUsername } = useGeoGate(token, setToken);
  const { socket, connected } = useSocket(geoState === GEO_STATES.VERIFIED ? token : null);

  function handleUnauthorized() {
    setGeoState(GEO_STATES.IDLE);
  }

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