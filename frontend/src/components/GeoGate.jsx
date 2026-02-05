import { GEO_STATES } from "../hooks/useGeoGate";

const GeoGate = ({ geoState, verifyGeo }) => {

  return (
    <>
      <div>
        <button onClick={() => verifyGeo()} disabled={geoState === GEO_STATES.VERIFYING || geoState === GEO_STATES.RATE_LIMITED}>
          {geoState === GEO_STATES.DENIED || geoState === GEO_STATES.LOCATION_ERROR ? "retry" : geoState === GEO_STATES.VERIFYING ? "Loading.." : "Verify"}
        </button>
        <p>{geoState === GEO_STATES.VERIFIED ? "Your token is generated" : ""}</p>
        <p>{geoState === GEO_STATES.DENIED ? "Outside campus" : ""}</p>
        <p>{geoState === GEO_STATES.RATE_LIMITED ? `Slow down. Try again in 10 seconds.` : ""}</p>
        <p>{geoState === GEO_STATES.LOCATION_ERROR ? "Location permission denied. Please enable location access and try again." : ""}</p>
      </div>
    </>
  )
}
export default GeoGate;