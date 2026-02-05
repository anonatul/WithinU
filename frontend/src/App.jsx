import { GEO_STATES } from './hooks/useGeoGate';
import { useEffect, useState } from 'react';
import useGeoGate from './hooks/useGeoGate';
import GeoGate from './components/GeoGate';
import Rooms from './components/Rooms'
import './App.css';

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

  const { geoState, setGeoState, verifyGeo } = useGeoGate(token, setToken);

  function handleUnauthorized() {
    setGeoState(GEO_STATES.IDLE);
  }

  if (geoState !== GEO_STATES.VERIFIED) {
    return (
      <>
        <GeoGate
          geoState={geoState}
          verifyGeo={verifyGeo}
        />


      </>
    )
  }

  return (
    <Rooms
      token={token}
      onUnauthorized={handleUnauthorized}
    />
  )
}

export default App;